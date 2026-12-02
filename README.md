# CampusFix

CampusFix is a smart campus issue reporting and management system. Students report
maintenance problems (electrical, plumbing, furniture, cleanliness, internet, other)
and administrators triage, update status, and leave notes. Built with React, Vite,
Tailwind CSS and Supabase (Postgres with Row Level Security).

## Features

- Student registration and login (email + password), logout
- Separate administrator sign-in with server-verified role
- Student dashboard: totals by status, complaint list, search and filters
- Submit, edit (while still "Submitted") and delete own complaints
- Admin dashboard: all complaints, student info, filters, status + note updates
- Google Maps links for every campus building
- Row Level Security: students see only their own complaints; admins see all

## Administrator setup

Nobody is an administrator by default — new sign-ups always become students.
To promote an account to administrator, run this SQL in the Supabase SQL editor
(replace the email with the admin's actual email; the user must have signed up once):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
```

Verify with:

```sql
SELECT email, role
FROM public.profiles
JOIN auth.users ON auth.users.id = profiles.id;
```

Then sign in through "Administrator sign-in" on the app's home page.

## Security model

- `profiles` holds each user's role; users can only update their own display name
  (the `role` column is not writable by any client role).
- `complaints` are owner-scoped by RLS policies; a database trigger blocks students
  from changing `status` or `admin_note` or editing complaints already in processing.
- Anonymous (signed-out) requests have no access to either table.
- Only the public (anon) key appears in the frontend; privileged keys stay server-side.

## Development

```
npm install
npm run dev
```

Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables,
which Bolt fills in automatically when the project's Supabase database is connected.
