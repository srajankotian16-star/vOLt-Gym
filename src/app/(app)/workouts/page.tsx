import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChevronLeftIcon, PlusIcon } from "@/components/icons";
import { WorkoutsList } from "@/components/workouts-list";
import { formatVolume } from "@/lib/date";
import { getUserStats, listWorkouts } from "@/lib/queries";

export const metadata = { title: "Workouts" };

export default async function WorkoutsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const workouts = listWorkouts(userId);
  const stats = getUserStats(workouts);

  return (
    <div>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-smoke transition hover:text-white"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        Dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Training log</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Every session counts.
          </h1>
          <p className="mt-2 text-sm text-smoke">
            {workouts.length} session{workouts.length === 1 ? "" : "s"} logged ·{" "}
            {formatVolume(stats.totalVolume)} lifted all-time
          </p>
        </div>
        <Link href="/workouts/new" className="btn btn-primary px-5 py-3">
          <PlusIcon className="h-4 w-4" />
          Log workout
        </Link>
      </div>

      <div className="mt-8">
        {workouts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-16 text-center">
            <p className="font-display text-xl font-semibold">The log is empty.</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-smoke">
              Log your first session and this page becomes the most honest record of your training.
            </p>
            <Link href="/workouts/new" className="btn btn-primary mt-6 px-5 py-2.5">
              Log first workout
            </Link>
          </div>
        ) : (
          <WorkoutsList workouts={workouts} />
        )}
      </div>
    </div>
  );
}
