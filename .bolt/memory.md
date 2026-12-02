# Project memory

## Product intent & audience

- CampusFix: full-stack web app for reporting/tracking campus maintenance issues.
- Two user roles: **students** (report and track issues) and **administrators** (manage and resolve issues).
- Separate sign-in pages: student sign-in and administrator sign-in.

## Brand personality & voice

- Practical, institutional utility app; communication is clear and direct.
- Error states should explain security-conscious behavior (e.g., admin-only sign-in refusing non-admin accounts is intentional, not a malfunction).

## Visual design & UX direction

- Built with JSX + Tailwind CSS + Lucide React icons; no extra UI theme/icon packages.
- Use `@/` path alias for imports (maps to `src/`); avoid deep relative paths.
- Post-auth UX expectation: successful sign-in/sign-up should redirect immediately to the appropriate dashboard, not stay on the login page silently.
- Two distinct auth entry points: one for students, one for admins.

## Decisions, constraints & rationale

- Auth flow uses role-based access: accounts must be promoted to admin to use admin sign-in.
- Fixed bug: sign-in succeeded but lacked a redirect to dashboard, appearing non-functional to users.
- Test accounts were cleaned up; primary user account (fathimaj.cse@gmail.com, Fathima) promoted to administrator.
- Database backend is connected and functional (sign-up/confirm work); sandbox cannot run live connection tests due to missing connection values.

## Open questions & assumptions

- Specific database provider and schema details (tables, fields like email/password/confirmed/admin-role) are inferred from behavior; exact backend config not yet documented.
- Admin dashboard UI and student dashboard UI specifics not yet explored.
- Issue lifecycle states (e.g., reported → in-progress → resolved) and how they're presented to users are inferred but not confirmed.
- Additional admin features (assigning issues, categories, prioritization) not yet discussed.