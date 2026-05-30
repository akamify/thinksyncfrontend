# List Space Flow

## Public route

`/list-space` is a public marketplace entry point for owners or operators who want to list a coworking space, managed office, private office, meeting room, addon, or virtual office plan.

Current behavior:

1. User opens `http://localhost:4028/list-space` in the public marketplace app.
2. Next.js redirects the user to `http://localhost:3000/admin-registration`.
3. The admin app shows the full owner/company onboarding page.

The redirect uses `NEXT_PUBLIC_ADMIN_APP_URL` when it is available and falls back to `http://localhost:3000`. If the environment value already ends with `/admin`, the public app strips that segment so the final route stays `/admin-registration`.

## Admin flow

After onboarding or login, the owner/admin should continue through:

1. Admin registration and verification.
2. Admin KYC and company verification where configured.
3. Space listing creation from `/admin/CreateProperty`.
4. Media, location, amenities, pricing/resource setup, documents, addons, and review.
5. Publishing approval or Super Admin moderation.

## Local development ports

- Public marketplace app: `localhost:4028`
- Admin panel app: `localhost:3000`
- Backend API: `localhost:5000/api`

## Production note

For production, set `NEXT_PUBLIC_ADMIN_APP_URL` to the admin app origin, for example `https://admin.example.com`.
