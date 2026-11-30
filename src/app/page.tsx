import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoltIcon,
  CalendarIcon,
  DumbbellIcon,
  FlameIcon,
  MapPinIcon,
  TrendIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { FocusBadge } from "@/components/ui";
import type { Focus } from "@/lib/types";

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-semibold tracking-tight text-white">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</p>
    </div>
  );
}

function FeatureCard({
  number,
  icon,
  title,
  body,
}: {
  number: string;
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="group rounded-2xl border border-line bg-panel/60 p-6 transition duration-200 hover:border-volt/30 hover:bg-panel">
      <div className="flex items-start justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-volt/10 text-volt">
          {icon}
        </span>
        <span className="font-display text-xs font-semibold text-white/15">{number}</span>
      </div>
      <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-white">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-smoke">{body}</p>
    </div>
  );
}

const PROGRAMS: Array<{
  title: string;
  focus: Focus;
  description: string;
  details: string[];
}> = [
  {
    title: "Strength & Power",
    focus: "Push",
    description:
      "Squat, bench, pull. Four lifting days a week with progressive overload built into every block.",
    details: ["4 sessions / week", "Main-lift focused", "8-week blocks"],
  },
  {
    title: "Engine Room",
    focus: "Conditioning",
    description:
      "Rowing, sleds and intervals that build a motor worth having. Hard, short and measurable.",
    details: ["3 sessions / week", "Zone 2 + intervals", "Heart-rate guided"],
  },
  {
    title: "Rebuild & Recovery",
    focus: "Mobility",
    description:
      "Mobility, breath work and low-intensity strength for the weeks your body asks for less load.",
    details: ["3 sessions / week", "Low impact", "Coach check-ins"],
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-xs font-medium text-white/60 md:flex">
            <a href="#inside" className="transition hover:text-white">
              Inside the app
            </a>
            <a href="#programs" className="transition hover:text-white">
              Programs
            </a>
            <a href="#classes" className="transition hover:text-white">
              Classes
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn btn-ghost px-3 py-2 text-xs">
              Member login
            </Link>
            <Link href="/login" className="btn btn-primary px-4 py-2 text-xs">
              Start training
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative flex min-h-[100svh] items-end overflow-hidden pb-14 pt-32 sm:pb-20">
        <Image
          src="/hero.jpg"
          alt="A long rack of dumbbells on the VOLT training floor"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_center] opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/60" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-2">
              <span className="h-px w-8 bg-volt" />
              Est. 2019 · Members only
            </p>
            <h1 className="mt-6 font-display text-[clamp(3.4rem,10vw,7.5rem)] font-bold leading-[0.88] tracking-[-0.055em] text-white">
              TRAIN LIKE
              <br />
              IT <span className="text-volt">MATTERS.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
              Log every session, watch the work add up and get on the floor with a room that shows
              up. VOLT is the training app for people who keep score.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login" className="btn btn-primary px-6 py-3.5">
                Start training
                <ArrowUpRightIcon className="h-4 w-4" />
              </Link>
              <a href="#inside" className="btn btn-outline px-6 py-3.5">
                See what&apos;s inside
              </a>
            </div>
            <div className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <HeroStat value="24/7" label="Floor access" />
              <HeroStat value="10+" label="Classes weekly" />
              <HeroStat value="8 wks" label="Program blocks" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-20 right-8 z-10 hidden w-72 rounded-2xl border border-white/10 bg-ink/75 p-5 shadow-2xl backdrop-blur-xl xl:block">
          <div className="flex items-center justify-between">
            <span className="eyebrow">This week</span>
            <span className="text-[11px] text-white/50">4 sessions</span>
          </div>
          <div className="mt-5 flex h-24 items-end gap-2">
            {[38, 64, 48, 92, 57, 76, 100].map((height, index) => (
              <div
                key={index}
                className={`flex-1 rounded-t-sm ${index === 6 ? "bg-volt" : "bg-white/15"}`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-[11px]">
            <span className="text-white/50">Weekly volume</span>
            <span className="font-display font-semibold text-volt">18.4 t</span>
          </div>
        </div>
      </section>

      <div className="border-y border-line bg-coal/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35 sm:justify-between sm:px-8">
          <span>Strength</span>
          <span className="h-1 w-1 rounded-full bg-volt/60" />
          <span>Conditioning</span>
          <span className="h-1 w-1 rounded-full bg-volt/60" />
          <span>Mobility</span>
          <span className="h-1 w-1 rounded-full bg-volt/60" />
          <span>Coaching</span>
          <span className="h-1 w-1 rounded-full bg-volt/60" />
          <span>Community</span>
        </div>
      </div>

      <section id="inside" className="relative border-b border-line bg-coal/40 py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <p className="eyebrow">Inside the app</p>
              <h2 className="mt-4 max-w-lg font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white text-balance sm:text-5xl">
                Everything you&apos;d scribble in a notebook. Without the notebook.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-smoke">
                Log a session in under a minute, see weekly volume climb and book your next class
                before the good spots go. Your training history stays with your account — phone,
                laptop, wherever.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {["Session log", "Volume tracking", "Class booking", "Streaks"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-panel px-3 py-1.5 text-[11px] font-medium text-white/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FeatureCard
                number="01"
                icon={<DumbbellIcon className="h-5 w-5" />}
                title="Log the work"
                body="Exercises, sets, reps and load. Add a note about how it felt while it's fresh."
              />
              <FeatureCard
                number="02"
                icon={<TrendIcon className="h-5 w-5" />}
                title="Watch it add up"
                body="Weekly tonnage, focus split and personal bests — the honest version of progress."
              />
              <FeatureCard
                number="03"
                icon={<CalendarIcon className="h-5 w-5" />}
                title="Book the room"
                body="Strength, conditioning, boxing, yoga. Reserve a spot and see who's coaching."
              />
              <FeatureCard
                number="04"
                icon={<FlameIcon className="h-5 w-5" />}
                title="Keep the streak"
                body="Consecutive training weeks, in plain sight. Miss one and the number tells the truth."
              />
            </div>
          </div>
        </div>
      </section>

      <section id="programs" className="py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Programs</p>
              <h2 className="mt-4 max-w-xl font-display text-4xl font-semibold tracking-tight text-white text-balance sm:text-5xl">
                Pick a lane. Put in the work.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-smoke">
              Every program runs in eight-week blocks with a coach on the floor. Bring your log —
              the app keeps the receipts.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PROGRAMS.map((program, index) => (
              <div
                key={program.title}
                className="group relative overflow-hidden rounded-3xl border border-line bg-panel/60 p-7 transition duration-200 hover:border-volt/30 hover:bg-panel"
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-5xl font-bold leading-none text-white/[0.06]">
                    0{index + 1}
                  </span>
                  <FocusBadge focus={program.focus} />
                </div>
                <h3 className="mt-8 font-display text-2xl font-semibold tracking-tight text-white">
                  {program.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-smoke">{program.description}</p>
                <ul className="mt-8 space-y-2.5 border-t border-line pt-5">
                  {program.details.map((detail) => (
                    <li key={detail} className="flex items-center gap-2 text-xs text-white/55">
                      <span className="h-1 w-1 rounded-full bg-volt" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="classes" className="relative overflow-hidden border-y border-line">
        <Image
          src="/barbell.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2">
              <MapPinIcon className="h-3.5 w-3.5" />
              The floor is open
            </p>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white text-balance sm:text-6xl">
              The bar is loaded. Your login is waiting.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55">
              Sign in to start a real training log, or step into the demo account and look around
              first. No credit card, no signup form.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="btn btn-primary px-6 py-3.5">
                Open member login
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/login" className="btn btn-outline px-6 py-3.5">
                Try the demo
                <BoltIcon className="h-4 w-4 text-volt" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-ink">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-4 text-xs leading-relaxed text-smoke">
                A members&apos; gym app built for the long game. Train, log, repeat.
              </p>
            </div>
            <div className="flex gap-16 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                  App
                </p>
                <ul className="mt-3 space-y-2 text-smoke">
                  <li>
                    <Link href="/login" className="transition hover:text-white">
                      Member login
                    </Link>
                  </li>
                  <li>
                    <a href="#inside" className="transition hover:text-white">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#programs" className="transition hover:text-white">
                      Programs
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                  Gym
                </p>
                <ul className="mt-3 space-y-2 text-smoke">
                  <li>12 Foundry Lane</li>
                  <li>Access · 24/7</li>
                  <li>Staffed · 6am–10pm daily</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[10px] uppercase tracking-[0.16em] text-white/25">
            <span>© {new Date().getFullYear()} VOLT Gyms</span>
            <span>Built with Next.js · Auth.js · SQLite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
