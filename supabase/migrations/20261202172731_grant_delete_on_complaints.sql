/*
# Grant DELETE on complaints to authenticated

1. Problem
- The grants migration revoked ALL on complaints and re-granted only SELECT/INSERT/UPDATE, forgetting DELETE. Students deleting their own still-unprocessed complaints (and admins deleting any) now fail with "permission denied for table profiles" style errors (42501 on complaints).

2. Changes
- GRANT DELETE ON public.complaints TO authenticated. RLS policies still restrict which rows can be deleted: students only their own while status = 'Submitted', admins all rows.

3. Security
- Delete policies unchanged; this only adds the missing table privilege.
*/

GRANT DELETE ON public.complaints TO authenticated;
