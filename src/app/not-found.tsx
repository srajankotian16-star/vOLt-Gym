import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo />
      <p className="mt-10 font-display text-[clamp(4rem,16vw,9rem)] font-bold leading-none tracking-[-0.06em] text-white/[0.08]">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Wrong rack.</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-smoke">
        That page is not on the floor plan. Head back to the dashboard and pick up where you left
        off.
      </p>
      <div className="mt-7 flex gap-3">
        <Link href="/dashboard" className="btn btn-primary px-5 py-2.5">
          Dashboard
        </Link>
        <Link href="/" className="btn btn-outline px-5 py-2.5">
          Home
        </Link>
      </div>
    </div>
  );
}
