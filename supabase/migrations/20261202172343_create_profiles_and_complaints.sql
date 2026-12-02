/*
# Create profiles and complaints tables for CampusFix

1. New Tables
- `profiles` — one row per user account.
  - `id` (uuid, primary key, matches auth.users id)
  - `full_name` (text, not null) — the student's or staff member's name
  - `role` (text, not null, default 'student', check role in ('student','admin')) — determines permissions
  - `created_at` (timestamptz, default now())
- `complaints` — one row per reported campus issue.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `user_id` (uuid, not null, default auth.uid(), references auth.users on delete cascade) — the student who filed it
  - `title` (text, not null) — short complaint title
  - `description` (text, not null) — full details of the issue
  - `category` (text, not null, check in ('Electrical','Plumbing','Furniture','Cleanliness','Internet','Other'))
  - `location` (text, not null) — campus building or location name
  - `status` (text, not null, default 'Submitted', check in ('Submitted','In Progress','Resolved','Rejected'))
  - `admin_note` (text, nullable) — note written by an administrator
  - `created_at`, `updated_at` (timestamptz)

2. Modified Tables
- New trigger `on_auth_user_created`: whenever a new user signs up in Supabase Auth, a matching `profiles` row is created automatically with role 'student'. Administrators are NEVER assigned automatically — an existing admin (or a manual database operation) must set the role.
- Trigger `set_updated_at` on `complaints` keeps `updated_at` current.

3. Security
- RLS enabled on both tables.
- `profiles`: users can read their own profile; users can update only their `full_name` (NOT their `role`); inserts happen via the trigger (service role).
- `complaints`: students see/edit only their own complaints and cannot change `status` or `admin_note`; administrators (role = 'admin', checked server-side via their profile) see and manage ALL complaints.
- Grants: SELECT/INSERT/UPDATE on `complaints` to `authenticated` only; SELECT/UPDATE(name) on `profiles` to `authenticated` only. `service_role` keeps full access for the trigger.

4. Important Notes
- To promote an administrator, run the SQL documented in the app (SET A USER AS ADMIN section in README):
  UPDATE public.profiles SET role = 'admin' WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
- Email confirmation is assumed OFF so new sign-ups get a session immediately.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('Electrical','Plumbing','Furniture','Cleanliness','Internet','Other')),
  location text NOT NULL,
  status text NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted','In Progress','Resolved','Rejected')),
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS complaints_user_id_idx ON public.complaints (user_id);
CREATE INDEX IF NOT EXISTS complaints_status_idx ON public.complaints (status);
CREATE INDEX IF NOT EXISTS complaints_category_idx ON public.complaints (category);

GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;
GRANT SELECT, UPDATE (full_name) ON public.profiles TO authenticated;

-- Auto-create a student profile on sign-up. Never sets admin automatically.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Student'), 'student')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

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

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS complaints_set_updated_at ON public.complaints;
CREATE TRIGGER complaints_set_updated_at
BEFORE UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- profiles: users can read their own profile only
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- profiles: users can update only their display name; role is NOT updatable by users
DROP POLICY IF EXISTS "Users can update own display name" ON public.profiles;
CREATE POLICY "Users can update own display name"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- complaints: students see only their own complaints, admins see all
DROP POLICY IF EXISTS "Students view own complaints" ON public.complaints;
CREATE POLICY "Students view own complaints"
ON public.complaints FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Students insert own complaints" ON public.complaints;
CREATE POLICY "Students insert own complaints"
ON public.complaints FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- students may edit their complaint text/category/location only while status = 'Submitted';
-- admins may edit everything. Students can never set status or admin_note.
DROP POLICY IF EXISTS "Students update own unprocessed complaints" ON public.complaints;
CREATE POLICY "Students update own unprocessed complaints"
ON public.complaints FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND status = 'Submitted')
WITH CHECK (
  auth.uid() = user_id
  AND status = 'Submitted'
  AND status = (SELECT status FROM public.complaints WHERE id = id)
  AND admin_note IS NOT DISTINCT FROM (SELECT admin_note FROM public.complaints WHERE id = id)
);

DROP POLICY IF EXISTS "Admins update all complaints" ON public.complaints;
CREATE POLICY "Admins update all complaints"
ON public.complaints FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Students delete own unprocessed complaints" ON public.complaints;
CREATE POLICY "Students delete own unprocessed complaints"
ON public.complaints FOR DELETE
TO authenticated
USING (auth.uid() = user_id AND status = 'Submitted');

DROP POLICY IF EXISTS "Admins delete all complaints" ON public.complaints;
CREATE POLICY "Admins delete all complaints"
ON public.complaints FOR DELETE
TO authenticated
USING (public.is_admin());
