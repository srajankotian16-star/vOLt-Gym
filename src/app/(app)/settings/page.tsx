import { redirect } from "next/navigation";
import { signOutAction, switchAccountAction } from "@/app/actions/auth";
import { auth } from "@/auth";
import { ClearHistoryButton } from "@/components/clear-history-button";
import { CheckIcon, GoogleIcon, LogOutIcon } from "@/components/icons";
import { Avatar } from "@/components/ui";
import { formatMemberSince } from "@/lib/date";
import { countBookings, countWorkouts, getUserById } from "@/lib/queries";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = getUserById(userId);
  if (!user) redirect("/login");

  const workoutCount = countWorkouts(userId);
  const bookingCount = countBookings(userId);
  const isGoogle = user.provider === "google";
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const memberSince = formatMemberSince(user.created_at);

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">Account</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Settings.
      </h1>
      <p className="mt-2 text-sm text-smoke">Your profile, sign-in method and data controls.</p>

      <div className="mt-8 space-y-4">
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar
              name={user.name}
              image={user.image}
              className="h-16 w-16 text-lg"
            />
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-xl font-semibold tracking-tight">
                {user.name ?? "Member"}
              </h2>
              <p className="mt-1 truncate text-sm text-smoke">{user.email}</p>
            </div>
            <span className="rounded-full border border-line bg-coal px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/50">
              {isGoogle ? "Google account" : "Demo account"}
            </span>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke">
                Member since
              </dt>
              <dd className="mt-1.5 text-sm text-white">{memberSince}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke">
                Workouts
              </dt>
              <dd className="mt-1.5 text-sm text-white">{workoutCount}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke">
                Class bookings
              </dt>
              <dd className="mt-1.5 text-sm text-white">{bookingCount}</dd>
            </div>
          </dl>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">Sign-in & security</h2>
          <p className="mt-1 text-xs text-smoke">
            One verified identity, no password to lose. Sessions live in a signed HttpOnly cookie.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-coal/50 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white">
              <GoogleIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white">
                {isGoogle ? "Google connected" : "Demo access"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-smoke">
                {isGoogle
                  ? `Signed in as ${user.email}.`
                  : "This shared demo account is for exploring the app. Sign in with Google to start a private training log."}
              </p>
            </div>
            {isGoogle ? (
              <CheckIcon className="h-4 w-4 shrink-0 text-volt" />
            ) : googleEnabled ? (
              <form action={switchAccountAction}>
                <button
                  type="submit"
                  className="shrink-0 text-[11px] font-semibold text-volt transition hover:text-white"
                >
                  Switch account
                </button>
              </form>
            ) : null}
          </div>

          {!googleEnabled && !isGoogle ? (
            <p className="mt-3 text-[11px] leading-relaxed text-smoke/80">
              Google sign-in is not configured yet. Add{" "}
              <code className="rounded bg-white/[0.06] px-1 py-0.5 text-white/70">
                AUTH_GOOGLE_ID
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/[0.06] px-1 py-0.5 text-white/70">
                AUTH_GOOGLE_SECRET
              </code>{" "}
              to <code className="rounded bg-white/[0.06] px-1 py-0.5 text-white/70">.env.local</code>.
            </p>
          ) : null}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight">Your data</h2>
          <p className="mt-1 text-xs text-smoke">
            Everything is stored locally in SQLite and scoped to your account.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-coal/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-smoke">Workouts</p>
              <p className="mt-1.5 font-display text-2xl font-semibold">{workoutCount}</p>
            </div>
            <div className="rounded-xl border border-line bg-coal/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-smoke">Bookings</p>
              <p className="mt-1.5 font-display text-2xl font-semibold">{bookingCount}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ember/20 bg-ember/[0.03] p-4">
            <div className="max-w-sm">
              <p className="text-sm font-medium text-white">Clear workout history</p>
              <p className="mt-1 text-[11px] leading-relaxed text-smoke">
                Removes every session and exercise. Your account and class bookings stay.
              </p>
            </div>
            <ClearHistoryButton disabled={workoutCount === 0} />
          </div>
        </section>

        <section className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">Sign out</h2>
            <p className="mt-1 text-xs text-smoke">End this session on this device.</p>
          </div>
          <form action={signOutAction}>
            <button type="submit" className="btn btn-outline px-4 py-2.5 text-xs">
              <LogOutIcon className="h-3.5 w-3.5" />
              Sign out
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
