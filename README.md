# VOLT — Gym Member App

A full-stack gym app for members: log sessions, track weekly volume and streaks, book classes, and
sign in with Google. The public site and member portal share one dark, lime-accented design system.

> **Location:** `C:\Users\Shamya Kotian\gym-app` (standalone project — separate from OmniRoute).

## Stack

| Layer      | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Framework  | Next.js 16 (App Router, Server Components, Server Actions)   |
| Language   | TypeScript 5.9                                               |
| Styling    | Tailwind CSS v4 + Space Grotesk / Inter via `next/font`      |
| Auth       | Auth.js v5 (`next-auth@beta`) — Google OAuth + demo provider |
| Database   | SQLite via Node's built-in `node:sqlite` (`DatabaseSync`)    |
| Validation | Zod v4 on every write                                        |

**Requires Node 24+** (this build was verified on Node 26). `node:sqlite` is unflagged from Node
23.4 onward, so no native compilation or experimental flags are needed.

## Quick start

```bash
cd "C:\Users\Shamya Kotian\gym-app"
npm install
npm run dev
```

Open **http://localhost:3000**.

- **Demo:** click **“Explore the demo account”** on the login page. It includes 18 sessions across
  six weeks, volume history, a streak, and two class bookings.
- **Google:** add OAuth credentials to `.env.local` (steps below). The login page automatically
  enables the Google button once both variables exist.

A local `.env.local` with a generated `AUTH_SECRET` is already present. It is gitignored.

## Google sign-in setup

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create or select a project.
3. Configure the **OAuth consent screen** (External is fine for testing; add your own account as a
   test user while the app is in Testing).
4. Click **Create credentials → OAuth client ID → Web application**.
5. Add:
   - **Authorized JavaScript origin:** `http://localhost:3000`
   - **Authorized redirect URI:** `http://localhost:3000/api/auth/callback/google`
6. Put the credentials in `.env.local`:

   ```env
   AUTH_GOOGLE_ID=your-client-id.apps.googleusercontent.com
   AUTH_GOOGLE_SECRET=your-client-secret
   ```

7. Restart `npm run dev`. The button on `/login` now performs a real Google OAuth 2.0 sign-in.

For production, add the deployed origin and `https://your-domain/api/auth/callback/google` to the
same OAuth client, set `AUTH_SECRET` to a strong random value, and set `DEMO_LOGIN=false`.

### Environment variables

| Variable             | Required | Purpose                                                    |
| -------------------- | :------: | ---------------------------------------------------------- |
| `AUTH_SECRET`        |    Yes   | Signs the JWT session cookie                               |
| `AUTH_GOOGLE_ID`     |  For Google | Google OAuth client ID                                  |
| `AUTH_GOOGLE_SECRET` |  For Google | Google OAuth client secret                              |
| `DEMO_LOGIN`         |    No    | Defaults to enabled; set `false` to remove the demo button |
| `GYM_DATA_DIR`       |    No    | Override the SQLite directory (default `./data`)           |

### How auth works

- Auth.js v5 runs the OAuth callback at `/api/auth/*` and issues a signed, HttpOnly JWT session.
- On first sign-in, `src/auth.ts` upserts the Google profile into the `users` table; the JWT then
  carries the local user id and every query is scoped by it.
- Google passwords never reach the app. The demo provider is a credentialed shortcut that signs in a
  fixed local demo user — disable it for production.
- Session-aware pages call `auth()`; the protected layout redirects signed-out visitors to `/login`.

## What's included

| Route                 | Description                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `/`                   | Marketing landing page with full-bleed gym photography                                      |
| `/login`              | Google sign-in, demo access, OAuth error messaging, setup hint when credentials are missing |
| `/dashboard`          | Today's greeting, weekly stats, 8-week volume chart, streak dots, recent sessions, next classes |
| `/workouts`           | Filterable training log (focus chips)                                                       |
| `/workouts/new`       | Session logger with up to 20 exercise rows, live volume total and Zod validation             |
| `/workouts/[id]`      | Exercise breakdown, per-move volume, delete with confirmation                               |
| `/progress`           | 12-week chart, total load, average session, focus split, heaviest lifts                    |
| `/schedule`           | Weekly timetable, today highlight, live capacity, book/cancel a class                       |
| `/settings`           | Profile, Google connection status, data counts, clear history, sign out                     |

Database tables: `users`, `workouts`, `workout_exercises`, `classes`, `class_bookings`, `app_meta`.
The file lives at `data/gym.db` (WAL mode). Delete it to start fresh; the seeded demo data and class
timetable are recreated on the next start.

## Project map

```
src/
  auth.ts                     Auth.js config (Google + demo providers, JWT callbacks)
  app/
    page.tsx                  Landing page
    login/page.tsx            Sign-in page
    actions/                  Server actions: auth, workouts, bookings
    (app)/                    Authenticated shell + pages
    api/auth/[...nextauth]/   Auth.js route handlers
  components/                 UI, nav, charts, forms, booking and history controls
  lib/
    db.ts                     Schema, SQLite connection, demo/class seeding
    queries.ts                All parameterized data access (owner-scoped)
    types.ts, date.ts         Shared types and date/format helpers
  types/next-auth.d.ts        Session `user.id` augmentation
data/gym.db                   Local SQLite database (gitignored)
```

## Scripts

| Command             | Description                    |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start the dev server           |
| `npm run build`     | Production build               |
| `npm start`         | Run the production build       |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |

## Security notes

- Every server action re-checks the session and scopes SQL by `user_id` — you cannot read or delete
  another member's workouts or bookings.
- All workout input is validated server-side with Zod before it reaches SQLite; queries are
  parameterized.
- `DEMO_LOGIN` is a deliberately open shortcut. Set `DEMO_LOGIN=false` and keep Google OAuth enabled
  before exposing this app publicly.
- The demo account is shared. Google accounts get their own private log.
- Auth.js beta is pinned. Review `next-auth` release notes before upgrading a production deployment.

## Photo credits

- Hero: [Danielle Cerullo](https://unsplash.com/@dncerullo) on Unsplash
- Barbell: [Victor Freitas](https://unsplash.com/@victorfreitas) on Unsplash
