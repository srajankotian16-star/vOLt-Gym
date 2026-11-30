import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BookingForm } from "@/components/booking-form";
import { CalendarIcon, ChevronLeftIcon, ClockIcon, UsersIcon } from "@/components/icons";
import { DAY_LABELS, formatTime } from "@/lib/date";
import { listClasses } from "@/lib/queries";

export const metadata = { title: "Schedule" };

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function SchedulePage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const classes = listClasses(userId);
  const bookedCount = classes.filter((gymClass) => gymClass.is_booked).length;
  const now = new Date();
  const todayIndex = now.getDay();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const groups = DAY_ORDER.map((day) => ({
    day,
    label: DAY_LABELS[day],
    isToday: day === todayIndex,
    classes: classes.filter((gymClass) => gymClass.day_of_week === day),
  })).filter((group) => group.classes.length > 0);

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-smoke transition hover:text-white"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        Dashboard
      </Link>

      <div className="mt-4">
        <p className="eyebrow">Weekly timetable</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          The week, on the floor.
        </h1>
        <p className="mt-2 text-sm text-smoke">
          Book a spot up front. Classes are free for members — cancel any time.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-3.5 py-1.5 text-[11px] text-white/70">
          <CalendarIcon className="h-3.5 w-3.5 text-volt" />
          {classes.length} classes / week
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-3.5 py-1.5 text-[11px] text-white/70">
          <ClockIcon className="h-3.5 w-3.5 text-volt" />
          {bookedCount} booked
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-3.5 py-1.5 text-[11px] text-white/70">
          <UsersIcon className="h-3.5 w-3.5 text-volt" />
          Small groups
        </span>
      </div>

      <div className="mt-8 space-y-8">
        {groups.map((group) => (
          <section key={group.day}>
            <div className="flex items-center gap-3">
              <h2
                className={`font-display text-xs font-semibold uppercase tracking-[0.18em] ${
                  group.isToday ? "text-volt" : "text-white/60"
                }`}
              >
                {group.label}
              </h2>
              {group.isToday ? (
                <span className="rounded-full bg-volt px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-ink">
                  Today
                </span>
              ) : null}
              <span className="h-px flex-1 bg-line" />
            </div>

            <div className="mt-3 space-y-2">
              {group.classes.map((gymClass) => {
                const [hours, minutes] = gymClass.start_time.split(":").map(Number);
                const startMinutes = hours * 60 + minutes;
                const past = group.isToday && nowMinutes >= startMinutes;
                const full = gymClass.booked >= gymClass.capacity;
                const spotsLeft = Math.max(0, gymClass.capacity - gymClass.booked);

                return (
                  <div
                    key={gymClass.id}
                    className={`card flex flex-col gap-4 p-4 sm:flex-row sm:items-center ${
                      past ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 sm:block sm:w-24 sm:shrink-0">
                      <p className="font-display text-lg font-semibold leading-none text-white">
                        {formatTime(gymClass.start_time)}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-wide text-smoke">
                        {gymClass.duration_min} min
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{gymClass.name}</h3>
                        <span className="rounded-full border border-line px-2 py-0.5 text-[9px] uppercase tracking-wide text-white/40">
                          {gymClass.intensity}
                        </span>
                        {gymClass.is_booked ? (
                          <span className="text-[10px] font-semibold text-volt">You&apos;re in</span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-smoke">
                        {gymClass.coach} · {gymClass.description}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1 text-[10px] text-white/30">
                        <UsersIcon className="h-3 w-3" />
                        {spotsLeft} of {gymClass.capacity} spots left
                      </p>
                    </div>

                    <div className="shrink-0">
                      <BookingForm
                        classId={gymClass.id}
                        isBooked={gymClass.is_booked}
                        full={full}
                        past={past}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-10 border-t border-line pt-5 text-[11px] leading-relaxed text-smoke/70">
        Spaces are limited by the room, not the app. If you can&apos;t make it, cancel your spot so
        someone else can train.
      </p>
    </div>
  );
}
