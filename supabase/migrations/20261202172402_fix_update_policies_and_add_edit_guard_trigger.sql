/*
# Fix recursive policy checks and protect admin-only fields

1. Problem
- The previous UPDATE policies on `profiles` and `complaints` referenced their own tables in subqueries, which Postgres rejects with "infinite recursion detected in policy".

2. Changes
- `profiles` update policy simplified: identity check only. Role changes are already blocked because `authenticated` only holds the UPDATE(full_name) column grant.
- `complaints` student update policy simplified to an ownership check. A new trigger `enforce_complaint_edit_rules` (raising exceptions, not silently changing data) enforces the business rules server-side:
  - Students may only edit their OWN complaints.
  - Students may only edit while status is 'Submitted'.
  - Students may NEVER change `status` or `admin_note` (administrator-only fields).
- Admins bypass the restrictions because the trigger checks the server-side `is_admin()` function, which reads the user's profile role from the database (not from editable user metadata).

3. Security
- No grant changes. RLS remains enabled with the same policies otherwise.
*/

CREATE OR REPLACE FUNCTION public.enforce_complaint_edit_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.is_admin() THEN
    RETURN NEW;
  END IF;
  IF NEW.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'You can only edit your own complaints';
  END IF;
  IF OLD.status <> 'Submitted' THEN
    RAISE EXCEPTION 'This complaint is already being processed and can no longer be edited';
  END IF;
  IF NEW.status <> OLD.status THEN
    RAISE EXCEPTION 'Only administrators can change the complaint status';
  END IF;
  IF NEW.admin_note IS DISTINCT FROM OLD.admin_note THEN
    RAISE EXCEPTION 'Only administrators can add administrator notes';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS complaints_enforce_edit_rules ON public.complaints;
CREATE TRIGGER complaints_enforce_edit_rules
BEFORE UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION public.enforce_complaint_edit_rules();

DROP POLICY IF EXISTS "Students update own unprocessed complaints" ON public.complaints;
CREATE POLICY "Students update own unprocessed complaints"
ON public.complaints FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own display name" ON public.profiles;
CREATE POLICY "Users can update own display name"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);
