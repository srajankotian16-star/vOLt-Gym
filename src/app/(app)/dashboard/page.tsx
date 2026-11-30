import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  FlameIcon,
  PlusIcon,
  TargetIcon,
  TrendIcon,
} from "@/components/icons";
import { SectionHeading, StatCard } from "@/components/ui";
import { VolumeChart } from "@/components/volume-chart";
import {
  formatNextClass,
  formatRelativeDay,
  formatVolume,
  greeting,
  parseDateKey,
} from "@/lib/date";
import {
  getUpcomingClasses,
  getUserById,
  getUserStats,
  getWeeklyVolume,
  listClasses,
  listWorkouts,
} from "@/lib/queries";
import type { UpcomingClass } from "@/lib/types";

function UpcomingClassesCard({
  classes,
  bookedCount,
}: {
  classes: UpcomingClass[];
  bookedCount: number;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-white">Next up</h2>
          <p className="mt-1 text-xs text-smoke">
            {bookedCount} class{bookedCount === 1 ? "" : "es"} booked
          </p>
        </div>
        <Link
          href="/schedule"
          className="text-[11px] font-semibold text-smoke transition hover:text-volt"
        >
          Timetable →
        </Link>
      </div>

      <div className="mt-4 space-y-2">
        {classes.length === 0 ? (
          <p className="rounded-xl border border-line bg-coal/50 p-4 text-xs text-smoke">
            No classes on the board this week.
          </p>
        ) : (
          classes.map((gymClass) => (
            <div
              key={gymClass.id}
              className="rounded-xl border border-line bg-coal/50 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{gymClass.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-smoke">
                    <ClockIcon className="h-3 w-3" />
                    {formatNextClass(gymClass.next)}
                  </p>
                </div>
                {gymClass.is_booked ? (
                  <span className="shrink-0 rounded-full border border-volt/25 bg-volt/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-volt">
                    Booked
                  </span>
                ) : (
                  <span className="shrink-0 text-[10px] text-white/30">
                    {gymClass.coach.split(" ")[0]}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Link
        href="/schedule"
        className="mt-4 flex w-full items-center justify-center rounded-xl border border-line py-2.5 text-xs font-semibold text-white/80 transition hover:border-volt/30 hover:text-volt"
      >
        Book a class
      </Link>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = getUserById(userId);
  if (!user) redirect("/login");

  const workouts = listWorkouts(userId);
  const stats = getUserStats(workouts);
  const weeks = getWeeklyVolume(workouts, 8);
  const classes = listClasses(userId);
  const upcoming = getUpcomingClasses(classes, 2);
  const bookedCount = classes.filter((gymClass) => gymClass.is_booked).length;
  const firstName = user.name?.split(" ")[0] ?? "member";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const weekDelta = stats.thisWeek - stats.lastWeek;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs capitalize text-smoke">{today}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {greeting()}, {firstName}.
          </h1>
          <p className="mt-2 max-w-lg text-sm text-smoke">
            {workouts.length === 0
              ? "The first session is the whole game. Put something on the board."
              : stats.thisWeek > 0
                ? `${stats.thisWeek} session${stats.thisWeek === 1 ? "" : "s"} in the books this week. Keep the streak honest.`
                : "Nothing logged this week yet. There is still time to fix that."}
          </p>
        </div>
        <Link href="/workouts/new" className="btn btn-primary px-5 py-3">
          <PlusIcon className="h-4 w-4" />
          Log workout
        </Link>
      </div>

      {workouts.length === 0 ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-[1.5fr_0.85fr]">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-panel p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-volt/10 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
            <div className="relative">
              <p className="eyebrow">Day one</p>
              <h2 className="mt-4 max-w-md font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Your first session is the whole game.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-smoke">
                Log what you did today — even a short one. Volume, streaks and charts fill
                themselves from there.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/workouts/new" className="btn btn-primary px-5 py-2.5">
                  Log first workout
                </Link>
                <Link href="/schedule" className="btn btn-outline px-5 py-2.5">
                  Browse classes
                </Link>
              </div>
              <div className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-3">
                {[
                  ["01", "Pick a focus", "Push, pull, legs or conditioning."],
                  ["02", "Add your sets", "Name, sets, reps and load."],
                  ["03", "Save it", "Charts and streaks update instantly."],
                ].map(([number, title, body]) => (
                  <div key={number}>
                    <p className="font-display text-[11px] font-semibold text-volt">{number}</p>
                    <p className="mt-1.5 text-xs font-medium text-white">{title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-smoke">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <UpcomingClassesCard classes={upcoming} bookedCount={bookedCount} />
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="This week"
              value={stats.thisWeek}
              hint={
                stats.lastWeek === 0
                  ? "First sessions on the board"
                  : `${weekDelta >= 0 ? "+" : ""}${weekDelta} vs last week`
              }
              icon={<TargetIcon />}
            />
            <StatCard
              label="Weekly volume"
              value={formatVolume(stats.weeklyVolume)}
              hint="Total load lifted this week"
              icon={<TrendIcon />}
            />
            <StatCard
              label="Streak"
              value={`${stats.streakWeeks} wk${stats.streakWeeks === 1 ? "" : "s"}`}
              hint="Consecutive weeks with a session"
              icon={<FlameIcon />}
            />
            <StatCard
              label="All time"
              value={stats.totalSessions}
              hint={`${formatVolume(stats.totalVolume)} lifted`}
              icon={<ClockIcon />}
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
            <div className="space-y-4">
              <div className="card p-5">
                <SectionHeading
                  title="Eight-week load"
                  subtitle="Every session, added up."
                  action={{ href: "/progress", label: "Full progress" }}
                />
                <VolumeChart data={weeks} />
              </div>

              <div className="card overflow-hidden">
                <div className="px-5 pt-5">
                  <SectionHeading
                    title="Recent sessions"
                    subtitle="The last four things you put in."
                    action={{ href: "/workouts", label: "All workouts" }}
                  />
                </div>
                <div className="divide-y divide-line/70">
                  {workouts.slice(0, 4).map((workout) => {
                    const date = parseDateKey(workout.performed_at);
                    return (
                      <Link
                        key={workout.id}
                        href={`/workouts/${workout.id}`}
                        className="group flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/[0.025]"
                      >
                        <div className="w-10 shrink-0 rounded-lg border border-line bg-coal py-1.5 text-center">
                          <p className="text-[8px] font-semibold uppercase tracking-wider text-smoke">
                            {date.toLocaleDateString("en-US", { month: "short" })}
                          </p>
                          <p className="font-display text-sm font-semibold leading-none">
                            {date.getDate()}
                          </p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{workout.title}</p>
                          <p className="mt-0.5 text-[11px] text-smoke">
                            {formatRelativeDay(workout.performed_at)} ·{" "}
                            {workout.exercise_count} exercises · {workout.duration_min} min
                          </p>
                        </div>
                        <div className="hidden shrink-0 text-right sm:block">
                          <p className="font-display text-sm font-semibold text-white">
                            {formatVolume(workout.volume)}
                          </p>
                          <p className="text-[9px] uppercase tracking-wide text-white/25">
                            volume
                          </p>
                        </div>
                        <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-white/20 transition group-hover:text-volt" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                    Consistency
                  </h2>
                  <FlameIcon className="h-4 w-4 text-volt" />
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <p className="font-display text-4xl font-semibold leading-none tracking-tight text-white">
                    {stats.streakWeeks}
                  </p>
                  <p className="pb-1 text-xs text-smoke">week streak</p>
                </div>
                <div className="mt-5 flex gap-2">
                  {weeks.slice(-6).map((week) => (
                    <div key={week.start} className="flex-1 text-center">
                      <div
                        className={`mx-auto grid h-8 w-8 place-items-center rounded-full border ${
                          week.sessions > 0
                            ? "border-volt/40 bg-volt/10 text-volt"
                            : "border-line bg-white/[0.02] text-white/20"
                        }`}
                      >
                        {week.sessions > 0 ? (
                          <CheckIcon className="h-3.5 w-3.5" />
                        ) : (
                          <span className="h-1 w-1 rounded-full bg-current" />
                        )}
                      </div>
                      <p className="mt-1.5 truncate text-[9px] uppercase tracking-wide text-white/25">
                        {week.label === "This wk" ? "Now" : week.label}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-smoke">
                  {stats.streakWeeks > 0
                    ? "Showing up week after week is not motivation — it is a system. Protect it."
                    : "A streak starts with one session. Log today and the count begins."}
                </p>
              </div>

              <UpcomingClassesCard classes={upcoming} bookedCount={bookedCount} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
