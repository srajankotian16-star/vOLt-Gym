"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRightIcon, DumbbellIcon } from "@/components/icons";
import { EmptyState } from "@/components/ui";
import { formatRelativeDay, formatVolume, parseDateKey } from "@/lib/date";
import { FOCUS_STYLES, FOCUSES, type Focus, type WorkoutWithStats } from "@/lib/types";

type Filter = "All" | Focus;

export function WorkoutsList({ workouts }: { workouts: WorkoutWithStats[] }) {
  const [filter, setFilter] = useState<Filter>("All");

  const counts = useMemo(() => {
    const map = new Map<Focus, number>();
    for (const focus of FOCUSES) map.set(focus, 0);
    for (const workout of workouts) map.set(workout.focus, (map.get(workout.focus) ?? 0) + 1);
    return map;
  }, [workouts]);

  const filtered = useMemo(
    () => (filter === "All" ? workouts : workouts.filter((workout) => workout.focus === filter)),
    [filter, workouts],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("All")}
          className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition ${
            filter === "All"
              ? "border-volt/40 bg-volt/10 text-volt"
              : "border-line bg-panel/60 text-smoke hover:border-white/20 hover:text-white"
          }`}
        >
          All <span className="ml-1 opacity-50">{workouts.length}</span>
        </button>
        {FOCUSES.map((focus) => {
          const count = counts.get(focus) ?? 0;
          if (count === 0) return null;
          const active = filter === focus;

          return (
            <button
              key={focus}
              type="button"
              onClick={() => setFilter(focus)}
              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? FOCUS_STYLES[focus].badge
                  : "border-line bg-panel/60 text-smoke hover:border-white/20 hover:text-white"
              }`}
            >
              {focus} <span className="ml-1 opacity-50">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<DumbbellIcon />}
            title="No sessions here yet"
            body="Nothing logged under this focus. Pick another filter or put a new session on the board."
            action={{ href: "/workouts/new", label: "Log a workout" }}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line bg-panel/60">
            {filtered.map((workout) => {
              const date = parseDateKey(workout.performed_at);

              return (
                <Link
                  key={workout.id}
                  href={`/workouts/${workout.id}`}
                  className="group flex items-center gap-4 border-b border-line/70 px-4 py-4 transition hover:bg-white/[0.025] last:border-0 sm:px-5"
                >
                  <div className="w-11 shrink-0 rounded-xl border border-line bg-coal py-2 text-center">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-smoke">
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </p>
                    <p className="font-display text-lg font-semibold leading-none">
                      {date.getDate()}
                    </p>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">{workout.title}</p>
                      <span
                        className={`hidden items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-semibold sm:inline-flex ${FOCUS_STYLES[workout.focus].badge}`}
                      >
                        {workout.focus}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-smoke">
                      {formatRelativeDay(workout.performed_at)} · {workout.exercise_count} exercises
                      · {workout.duration_min} min
                    </p>
                  </div>

                  <div className="hidden shrink-0 text-right md:block">
                    <p className="font-display text-sm font-semibold text-white">
                      {formatVolume(workout.volume)}
                    </p>
                    <p className="text-[9px] uppercase tracking-wide text-white/25">volume</p>
                  </div>

                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-white/20 transition group-hover:text-volt" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
