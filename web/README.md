# Railway Express web app

Next.js frontend for Railway Express, built with the App Router, Tailwind CSS,
and shadcn/ui.

## Authentication

Sign-up and sign-in use [Better Auth](https://www.better-auth.com/) with email
and password, backed by the shared MongoDB database.

1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI`, `MONGODB_DB`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`.
3. Run `npm run dev`.

Routes:

- `/signup` creates an account.
- `/login` signs in.
- `/dashboard` is the protected passenger area.

Every new account is created with the `passenger` role. Better Auth's admin
plugin is already enabled so a future admin dashboard can call
`authClient.admin.setRole` to promote a passenger to `operator` or `admin`.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
