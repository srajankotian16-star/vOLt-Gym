export const FOCUSES = [
  "Push",
  "Pull",
  "Legs",
  "Full Body",
  "Conditioning",
  "Mobility",
] as const;

export type Focus = (typeof FOCUSES)[number];

export const FOCUS_STYLES: Record<Focus, { badge: string; dot: string; bar: string }> = {
  Push: {
    badge: "border-volt/30 bg-volt/10 text-volt",
    dot: "bg-volt",
    bar: "bg-volt",
  },
  Pull: {
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    dot: "bg-sky-400",
    bar: "bg-sky-400",
  },
  Legs: {
    badge: "border-orange-400/30 bg-orange-400/10 text-orange-300",
    dot: "bg-orange-400",
    bar: "bg-orange-400",
  },
  "Full Body": {
    badge: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    dot: "bg-violet-400",
    bar: "bg-violet-400",
  },
  Conditioning: {
    badge: "border-rose-400/30 bg-rose-400/10 text-rose-300",
    dot: "bg-rose-400",
    bar: "bg-rose-400",
  },
  Mobility: {
    badge: "border-teal-400/30 bg-teal-400/10 text-teal-300",
    dot: "bg-teal-400",
    bar: "bg-teal-400",
  },
};

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  provider: string;
  created_at: string;
}

export interface Workout {
  id: string;
  user_id: string;
  title: string;
  focus: Focus;
  duration_min: number;
  notes: string | null;
  performed_at: string;
  created_at: string;
}

export interface WorkoutWithStats extends Workout {
  volume: number;
  exercise_count: number;
}

export interface Exercise {
  id: string;
  workout_id: string;
  name: string;
  sets: number;
  reps: number;
  weight_kg: number;
  position: number;
}

export interface WorkoutDetail extends WorkoutWithStats {
  exercises: Exercise[];
}

export interface GymClass {
  id: string;
  name: string;
  coach: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  intensity: "Low" | "Moderate" | "High";
  capacity: number;
  description: string;
}

export interface ClassWithBooking extends GymClass {
  booked: number;
  is_booked: boolean;
}

export interface UpcomingClass extends ClassWithBooking {
  next: Date;
}

export interface WeekVolume {
  start: string;
  label: string;
  volume: number;
  sessions: number;
}

export interface FocusBreakdown {
  focus: Focus;
  sessions: number;
  volume: number;
}

export interface UserStats {
  thisWeek: number;
  lastWeek: number;
  weeklyVolume: number;
  streakWeeks: number;
  totalSessions: number;
  totalVolume: number;
}

export interface TopLift {
  name: string;
  weight: number;
  last_performed: string;
}

export interface NewExerciseInput {
  name: string;
  sets: number;
  reps: number;
  weight: number;
}

export interface NewWorkoutInput {
  title: string;
  focus: Focus;
  performed_at: string;
  duration_min: number;
  notes: string;
  exercises: NewExerciseInput[];
}