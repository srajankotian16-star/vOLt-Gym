import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { DeleteWorkoutButton } from "@/components/delete-workout-button";
import { ChevronLeftIcon, ClockIcon, DumbbellIcon, TrendIcon } from "@/components/icons";
import { FocusBadge } from "@/components/ui";
import { formatFullDate, formatNumber, formatVolume } from "@/lib/date";
import { getWorkout } from "@/lib/queries";

export const metadata: Metadata = { title: "Workout" };

export default async function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const workout = getWorkout(userId, id);
  if (!workout) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/workouts"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-smoke transition hover:text-white"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        Workouts
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <FocusBadge focus={workout.focus} />
            <span className="text-xs text-smoke">{formatFullDate(workout.performed_at)}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {workout.title}
          </h1>
          {workout.notes ? (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-smoke">{workout.notes}</p>
          ) : null}
        </div>
        <DeleteWorkoutButton workoutId={workout.id} />
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-smoke">
            <ClockIcon className="h-3 w-3" />
            Duration
          </div>
          <p className="mt-2.5 font-display text-xl font-semibold leading-none">
            {workout.duration_min} <span className="text-[11px] font-normal text-smoke">min</span>
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-smoke">
            <DumbbellIcon className="h-3 w-3" />
            Exercises
          </div>
          <p className="mt-2.5 font-display text-xl font-semibold leading-none">
            {workout.exercise_count}
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-smoke">
            <TrendIcon className="h-3 w-3" />
            Volume
          </div>
          <p className="mt-2.5 font-display text-xl font-semibold leading-none">
            {formatVolume(workout.volume)}
          </p>
        </div>
      </div>

      <div className="card mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-base font-semibold">Exercises</h2>
          <span className="text-[11px] text-smoke">
            {workout.exercise_count} move{workout.exercise_count === 1 ? "" : "s"}
          </span>
        </div>

        {workout.exercises.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-smoke">
            No exercises were recorded for this session.
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {workout.exercises.map((exercise, index) => {
              const exerciseVolume = exercise.sets * exercise.reps * exercise.weight_kg;

              return (
                <div
                  key={exercise.id}
                  className="grid grid-cols-[26px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-5"
                >
                  <span className="font-display text-[11px] font-semibold text-white/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{exercise.name}</p>
                    <p className="mt-0.5 text-[11px] text-smoke">
                      {exercise.sets} sets × {exercise.reps} reps
                      {exercise.weight_kg > 0 ? ` @ ${exercise.weight_kg} kg` : " · bodyweight"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-sm font-semibold text-white">
                      {exercise.weight_kg > 0 ? `${formatNumber(exerciseVolume)} kg` : "—"}
                    </p>
                    <p className="text-[9px] uppercase tracking-wide text-white/25">volume</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-coal/40 px-5 py-4">
        <p className="text-[11px] leading-relaxed text-smoke">
          Session totals are calculated as sets × reps × load for every exercise. Bodyweight moves
          add reps to the log but no tonnage.
        </p>
      </div>
    </div>
  );
}
