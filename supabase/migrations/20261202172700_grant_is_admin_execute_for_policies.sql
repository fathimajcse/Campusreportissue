/*
# Fix is_admin() execute grant for RLS policy evaluation

1. Problem
- After revoking EXECUTE from PUBLIC, the RLS policies that call `public.is_admin()` fail with "permission denied for function is_admin", because policies evaluate the function as the invoking role (authenticated), even though the function itself is SECURITY DEFINER.

2. Changes
- `is_admin()`: stays SECURITY DEFINER (it reads profiles with RLS as the definer) but is granted EXECUTE to `authenticated` so policies can call it. Revoked from PUBLIC and anon so unauthenticated callers cannot invoke it via RPC.
- `handle_new_user()` and `enforce_complaint_edit_rules()`: switched to SECURITY INVOKER and keep EXECUTE revoked from everyone — they run only as triggers, and invoker rights avoids exposing them as callable functions (also resolves the security linter warnings for them).
- `handle_new_user` as invoker would fail under RLS (auth.users trigger runs as the supabase_auth_admin role); it is left SECURITY DEFINER with search_path pinned, which is the standard Supabase pattern, and EXECUTE stays revoked so it cannot be called remotely.

3. Security
- Policy behaviour unchanged. Only execution grants adjusted.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.enforce_complaint_edit_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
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
