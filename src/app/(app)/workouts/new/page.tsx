import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChevronLeftIcon } from "@/components/icons";
import { NewWorkoutForm } from "@/components/new-workout-form";
import { toDateKey } from "@/lib/date";

export const metadata = { title: "Log workout" };

export default async function NewWorkoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/workouts"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-smoke transition hover:text-white"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        Workouts
      </Link>

      <div className="mt-4">
        <p className="eyebrow">Training log</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Log a session.
        </h1>
        <p className="mt-2 text-sm text-smoke">
          Write down the work while it is still fresh. You can add up to 20 exercises.
        </p>
      </div>

      <div className="card mt-8 p-5 sm:p-8">
        <NewWorkoutForm today={toDateKey(new Date())} />
      </div>
    </div>
  );
}
