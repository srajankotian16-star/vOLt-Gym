import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signInWithDemo, signInWithGoogle } from "@/app/actions/auth";
import { auth } from "@/auth";
import { ArrowRightIcon, CheckIcon, GoogleIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { getUserById } from "@/lib/queries";

export const metadata = { title: "Member login" };

const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "That email is already tied to another sign-in method. Use the original method and try again.",
  OAuthSignin: "Google sign-in could not be started. Check the OAuth configuration and try again.",
  OAuthCallback: "Google returned an error. Check the redirect URI and try again.",
  AccessDenied: "Access was denied. If this is a shared machine, try a different Google account.",
  Configuration:
    "Auth is not configured correctly. Check AUTH_SECRET and the Google OAuth credentials.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id && getUserById(session.user.id)) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const demoEnabled = process.env.DEMO_LOGIN !== "false";
  const errorMessage = params.error
    ? (ERROR_MESSAGES[params.error] ?? "We could not complete that sign-in. Please try again.")
    : null;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-xs text-smoke transition hover:text-white">
            Back to site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <p className="eyebrow">Member access</p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Welcome back.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-smoke">
            Sign in to log sessions, book classes and keep your streak alive.
          </p>

          {errorMessage ? (
            <div className="mt-6 rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-xs leading-relaxed text-ember">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-8 space-y-3">
            {googleEnabled ? (
              <form action={signInWithGoogle}>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-[#1f1f1f] transition hover:bg-white/90 active:scale-[0.99]"
                >
                  <GoogleIcon className="h-5 w-5" />
                  Continue with Google
                </button>
              </form>
            ) : (
              <div className="rounded-2xl border border-line bg-panel/60 p-4">
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-full border border-line bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-white/40"
                >
                  <GoogleIcon className="h-5 w-5 opacity-40 grayscale" />
                  Continue with Google
                </button>
                <p className="mt-3 text-[11px] leading-relaxed text-smoke">
                  Add your Google OAuth credentials to{" "}
                  <code className="rounded bg-white/[0.06] px-1 py-0.5 text-white/70">.env.local</code>{" "}
                  and restart the app to enable it.
                </p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-ink p-2.5 text-[10px] leading-relaxed text-white/60">
                  {"AUTH_GOOGLE_ID=...\nAUTH_GOOGLE_SECRET=..."}
                </pre>
                <p className="mt-2 text-[10px] leading-relaxed text-white/35">
                  Redirect URI:{" "}
                  <span className="text-white/55">
                    http://localhost:3000/api/auth/callback/google
                  </span>
                </p>
              </div>
            )}

            {demoEnabled ? (
              <>
                <div className="flex items-center gap-3 py-2">
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-[10px] uppercase tracking-[0.2em] text-smoke">or</span>
                  <span className="h-px flex-1 bg-line" />
                </div>
                <form action={signInWithDemo}>
                  <button type="submit" className="btn btn-outline w-full px-5 py-3.5">
                    Explore the demo account
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                </form>
                <p className="text-center text-[11px] text-smoke">
                  Loaded with 18 sessions, 2 class bookings and six weeks of progress.
                </p>
              </>
            ) : null}
          </div>

          <div className="mt-10 rounded-2xl border border-line bg-coal/60 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <CheckIcon className="h-4 w-4 text-volt" />
              One account, everything in sync
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-smoke">
              Google sign-in uses OAuth 2.0 — your password is never shared with VOLT. Sessions are
              stored in a signed, HttpOnly cookie.
            </p>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-smoke/70">
          By continuing you agree to the gym rules and privacy policy.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-line lg:block">
        <Image
          src="/barbell.jpg"
          alt="A loaded barbell on the gym floor"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <div className="flex items-center gap-2">
            <span className="h-px w-8 bg-volt" />
            <span className="eyebrow">The floor</span>
          </div>
          <blockquote className="mt-5 max-w-md font-display text-3xl font-semibold leading-tight tracking-tight text-white">
            &ldquo;The work doesn&apos;t care how you feel. Show up, log it, come back
            stronger.&rdquo;
          </blockquote>
          <div className="mt-6 flex items-center gap-3 text-xs text-white/50">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-volt/20 font-semibold text-volt">
              MC
            </span>
            <div>
              <p className="font-medium text-white/80">Maya Chen</p>
              <p>Head coach · Strength</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
