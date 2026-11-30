export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, 12, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

/** Monday-first week start. */
export function startOfWeek(date: Date): Date {
  const next = new Date(date);
  next.setHours(12, 0, 0, 0);
  const offset = (next.getDay() + 6) % 7;
  next.setDate(next.getDate() - offset);
  return next;
}

export function formatFullDate(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatShortDate(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatRelativeDay(key: string, now = new Date()): string {
  const days = Math.round(
    (startOfDay(now).getTime() - startOfDay(parseDateKey(key)).getTime()) / 86_400_000,
  );

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days > 1 && days < 7) return `${days} days ago`;
  return formatShortDate(key);
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatMemberSince(createdAt: string): string {
  const date = new Date(createdAt.includes("T") ? createdAt : `${createdAt.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function greeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Next date/time this recurring class happens, strictly in the future. */
export function nextOccurrence(dayOfWeek: number, startTime: string, now = new Date()): Date {
  const [hours, minutes] = startTime.split(":").map(Number);
  const candidate = new Date(now);
  candidate.setHours(hours, minutes, 0, 0);

  const delta = (dayOfWeek - now.getDay() + 7) % 7;
  candidate.setDate(candidate.getDate() + delta);

  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 7);
  }

  return candidate;
}

export function formatNextClass(date: Date): string {
  const today = new Date();
  const tomorrow = addDays(today, 1);

  if (toDateKey(date) === toDateKey(today)) return `Today · ${formatClock(date)}`;
  if (toDateKey(date) === toDateKey(tomorrow)) return `Tomorrow · ${formatClock(date)}`;
  return `${date.toLocaleDateString("en-US", { weekday: "short" })} · ${formatClock(date)}`;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

export function formatVolume(volume: number): string {
  if (volume >= 10_000) return `${(volume / 1000).toFixed(1)}t`;
  return `${formatNumber(volume)} kg`;
}
