/*
# Fix admin complaint loading: direct FK to profiles + admin profile-read policy

1. Problem
- The admin dashboard embeds student names using the foreign key on complaints.user_id, but that key references auth.users, not public.profiles, so the embed is invalid and the complaints list fails to load for administrators.
- Even with a valid embed, the profiles SELECT policy only allowed users to read their OWN profile, so administrators could never see student names.

2. Changes
- Add a foreign key complaints.user_id -> public.profiles(id) (NOT VALID then VALIDATED; existing rows all satisfy it since profiles.id mirrors auth.users.id). This gives PostgREST a direct complaints -> profiles relationship for embedding.
- New RLS policy on profiles: administrators can read all profiles (needed to show student names on complaints). Students remain limited to their own profile.
- No grant or other policy changes.

3. Security
- The new profiles policy is scoped TO authenticated and uses is_admin(), which reads the caller's own profile row server-side. Students still cannot see other students' profiles.
*/

ALTER TABLE public.complaints
  ADD CONSTRAINT complaints_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) NOT VALID;

ALTER TABLE public.complaints
  VALIDATE CONSTRAINT complaints_user_id_profiles_fkey;

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.is_admin());
