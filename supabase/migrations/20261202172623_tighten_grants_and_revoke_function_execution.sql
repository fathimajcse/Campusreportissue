/*
# Tighten grants and revoke direct execution of helper functions

1. Changes
- Revoke every privilege from the `anon` role on `profiles` and `complaints`: this app requires sign-in, so unauthenticated visitors must not be able to reach these tables at all.
- Restrict `authenticated` on `profiles` to SELECT plus UPDATE on `full_name` ONLY — the `role` column can no longer be changed by users, even though the policy check alone would allow same-row updates.
- Restrict `authenticated` on `complaints` to the columns the app actually writes: students set title/description/category/location; administrators additionally set status/admin_note (the server-side trigger already blocks students from changing those two, and RLS blocks cross-student access).
- REVOKE EXECUTE on the trigger/helper functions (`handle_new_user`, `enforce_complaint_edit_rules`, `is_admin`) from PUBLIC, anon and authenticated — they are used internally by triggers and policies, never called directly through the API.

2. Security
- No policy changes. RLS policies remain as before; this only removes surplus table/column privileges and blocks direct RPC calls to internal functions.
*/

REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.complaints FROM anon;

REVOKE ALL ON public.profiles FROM authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;

REVOKE ALL ON public.complaints FROM authenticated;
GRANT SELECT, INSERT (title, description, category, location) ON public.complaints TO authenticated;
GRANT UPDATE (title, description, category, location) ON public.complaints TO authenticated;
GRANT UPDATE (status, admin_note) ON public.complaints TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_complaint_edit_rules() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
