import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { FOCUS_STYLES, type Focus } from "@/lib/types";

export function FocusBadge({ focus, className = "" }: { focus: Focus; className?: string }) {
  const styles = FOCUS_STYLES[focus];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {focus}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-panel/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-smoke">{label}</p>
        {icon ? <span className="text-smoke/80 [&>svg]:h-4 [&>svg]:w-4">{icon}</span> : null}
      </div>
      <p className="mt-4 font-display text-3xl font-semibold leading-none tracking-tight text-white">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-smoke">{hint}</p> : null}
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-white">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs text-smoke">{subtitle}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-1 text-xs font-semibold text-smoke transition hover:text-volt"
        >
          {action.label}
          <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-volt/10 text-volt [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-smoke">{body}</p>
      {action ? (
        <Link href={action.href} className="btn btn-primary mt-6 px-5 py-2.5">
          {action.label}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function Avatar({
  name,
  image,
  className = "h-9 w-9 text-xs",
}: {
  name: string | null;
  image: string | null;
  className?: string;
}) {
  const initials = (name ?? "Member")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (image) {
    return (
      <img
        src={image}
        alt={name ?? "Member"}
        referrerPolicy="no-referrer"
        className={`${className} rounded-full object-cover ring-1 ring-white/10`}
      />
    );
  }

  return (
    <span
      className={`${className} grid place-items-center rounded-full bg-volt/15 font-semibold text-volt ring-1 ring-volt/20`}
    >
      {initials}
    </span>
  );
}

export function Meter({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06] ${className}`}>
      <div
        className="h-full rounded-full bg-volt transition-[width] duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
