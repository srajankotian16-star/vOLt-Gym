import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChevronLeftIcon, ClockIcon, FlameIcon, TargetIcon, TrophyIcon, TrendIcon } from "@/components/icons";
import { EmptyState, SectionHeading, StatCard } from "@/components/ui";
import { VolumeChart } from "@/components/volume-chart";
import { formatNumber, formatRelativeDay, formatVolume } from "@/lib/date";
import {
  getFocusBreakdown,
  getTopLifts,
  getUserStats,
  getWeeklyVolume,
  listWorkouts,
} from "@/lib/queries";
import { FOCUS_STYLES } from "@/lib/types";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const workouts = listWorkouts(userId);
  const stats = getUserStats(workouts);
  const weeks = getWeeklyVolume(workouts, 12);
  const breakdown = getFocusBreakdown(workouts);
  const topLifts = getTopLifts(userId, 5);
  const bestWeek = weeks.reduce(
    (best, week) => (week.volume > best.volume ? week : best),
    weeks[0],
  );
  const averageSession = stats.totalSessions > 0 ? stats.totalVolume / stats.totalSessions : 0;

  return (
    <div>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-smoke transition hover:text-white"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        Dashboard
      </Link>

      <div className="mt-4">
        <p className="eyebrow">Progress</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          The long game.
        </h1>
        <p className="mt-2 max-w-lg text-sm text-smoke">
          Volume, focus split and the lifts that are actually moving. No vanity metrics.
        </p>
      </div>

      {workouts.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<TrendIcon />}
            title="No data to chart yet"
            body="Log a session and your volume, focus split and personal bests will start showing up here."
            action={{ href: "/workouts/new", label: "Log a workout" }}
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Total load"
              value={formatVolume(stats.totalVolume)}
              hint="All-time volume lifted"
              icon={<TrendIcon />}
            />
            <StatCard
              label="Sessions"
              value={stats.totalSessions}
              hint="Workouts in the log"
              icon={<TargetIcon />}
            />
            <StatCard
              label="Avg session"
              value={formatVolume(averageSession)}
              hint="Volume per workout"
              icon={<ClockIcon />}
            />
            <StatCard
              label="Best week"
              value={formatVolume(bestWeek.volume)}
              hint={
                bestWeek.volume > 0
                  ? `${bestWeek.sessions} session${bestWeek.sessions === 1 ? "" : "s"} · ${bestWeek.label}`
                  : "No volume recorded yet"
              }
              icon={<FlameIcon />}
            />
          </div>

          <div className="card mt-4 p-5 sm:p-6">
            <SectionHeading
              title="Twelve-week load"
              subtitle="Weekly tonnage across every logged session."
            />
            <VolumeChart data={weeks} height={220} />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card p-5 sm:p-6">
              <SectionHeading title="Volume by focus" subtitle="Where the work is going." />
              <div className="space-y-5">
                {breakdown.map((entry) => {
                  const share =
                    stats.totalVolume > 0
                      ? Math.round((entry.volume / stats.totalVolume) * 100)
                      : Math.round((entry.sessions / stats.totalSessions) * 100);
                  const styles = FOCUS_STYLES[entry.focus];

                  return (
                    <div key={entry.focus}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex items-center gap-2 font-medium text-white">
                          <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
                          {entry.focus}
                        </span>
                        <span className="text-[11px] text-smoke">
                          {formatVolume(entry.volume)} · {entry.sessions} session
                          {entry.sessions === 1 ? "" : "s"}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className={`h-full rounded-full ${styles.bar}`}
                          style={{ width: `${Math.max(3, share)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5 sm:p-6">
              <SectionHeading title="Heaviest lifts" subtitle="Best load recorded per movement." />
              <div className="space-y-4">
                {topLifts.length === 0 ? (
                  <p className="text-sm text-smoke">
                    Add some loaded exercises to start tracking your best lifts.
                  </p>
                ) : (
                  topLifts.map((lift, index) => (
                    <div key={lift.name} className="flex items-center gap-3">
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-[10px] font-semibold ${
                          index === 0
                            ? "border-volt/30 bg-volt/10 text-volt"
                            : "border-line bg-coal text-smoke"
                        }`}
                      >
                        {index === 0 ? <TrophyIcon className="h-3.5 w-3.5" /> : index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{lift.name}</p>
                        <p className="mt-0.5 text-[10px] text-smoke">
                          Last performed {formatRelativeDay(lift.last_performed)}
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-sm font-semibold text-volt">
                        {formatNumber(lift.weight)} kg
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
