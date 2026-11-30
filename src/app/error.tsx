"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ember/10 text-ember">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          className="h-5 w-5"
        >
          <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
        Something slipped.
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-smoke">
        The page hit an unexpected error. Try again — if it keeps happening, check the server logs.
      </p>
      <div className="mt-7 flex gap-3">
        <button type="button" onClick={reset} className="btn btn-primary px-5 py-2.5">
          Try again
        </button>
        <Link href="/dashboard" className="btn btn-outline px-5 py-2.5">
          Dashboard
        </Link>
      </div>
      {error.digest ? (
        <p className="mt-6 text-[10px] uppercase tracking-[0.18em] text-white/20">
          Error {error.digest}
        </p>
      ) : null}
    </div>
  );
}
