import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import {
  addDays,
  formatShortDate,
  nextOccurrence,
  startOfWeek,
  toDateKey,
} from "@/lib/date";
import {
  FOCUSES,
  type ClassWithBooking,
  type Exercise,
  type Focus,
  type FocusBreakdown,
  type NewWorkoutInput,
  type TopLift,
  type UpcomingClass,
  type User,
  type UserStats,
  type WeekVolume,
  type WorkoutDetail,
  type WorkoutWithStats,
} from "@/lib/types";

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  provider: string;
  created_at: string;
}

interface WorkoutRow {
  id: string;
  user_id: string;
  title: string;
  focus: Focus;
  duration_min: number;
  notes: string | null;
  performed_at: string;
  created_at: string;
  volume: number;
  exercise_count: number;
}

interface ExerciseRow {
  id: string;
  workout_id: string;
  name: string;
  sets: number;
  reps: number;
  weight_kg: number;
  position: number;
}

interface ClassRow {
  id: string;
  name: string;
  coach: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  intensity: ClassWithBooking["intensity"];
  capacity: number;
  description: string;
  booked: number;
  is_booked: number;
}

export function getUserById(id: string): User | null {
  const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  return row ?? null;
}

export function getUserByEmail(email: string): User | null {
  const row = getDb().prepare("SELECT * FROM users WHERE email = ?").get(email) as
    | UserRow
    | undefined;
  return row ?? null;
}

export function upsertUser(input: {
  email: string;
  name: string | null;
  image: string | null;
  provider: string;
}): User {
  getDb().prepare(
    `INSERT INTO users (id, email, name, image, provider)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       name = COALESCE(excluded.name, users.name),
       image = COALESCE(excluded.image, users.image),
       provider = excluded.provider`,
  ).run(`user_${randomUUID()}`, input.email, input.name, input.image, input.provider);

  const user = getUserByEmail(input.email);
  if (!user) throw new Error(`Failed to persist user ${input.email}`);
  return user;
}

const WORKOUT_SELECT = `
  SELECT w.id, w.user_id, w.title, w.focus, w.duration_min, w.notes,
         w.performed_at, w.created_at,
         COALESCE(SUM(we.sets * we.reps * we.weight_kg), 0) AS volume,
         COUNT(we.id) AS exercise_count
  FROM workouts w
  LEFT JOIN workout_exercises we ON we.workout_id = w.id
  WHERE w.user_id = ?
  GROUP BY w.id
`;

export function listWorkouts(userId: string): WorkoutWithStats[] {
  const rows = getDb()
    .prepare(`${WORKOUT_SELECT} ORDER BY w.performed_at DESC, w.created_at DESC`)
    .all(userId) as unknown as WorkoutRow[];

  return rows.map((row) => ({
    ...row,
    volume: Number(row.volume),
    exercise_count: Number(row.exercise_count),
  }));
}

export function getWorkout(userId: string, workoutId: string): WorkoutDetail | null {
  const summary = listWorkouts(userId).find((workout) => workout.id === workoutId);
  if (!summary) return null;

  const exercises = getDb()
    .prepare(
      "SELECT * FROM workout_exercises WHERE workout_id = ? ORDER BY position ASC, rowid ASC",
    )
    .all(workoutId) as unknown as ExerciseRow[];

  return { ...summary, exercises: exercises as Exercise[] };
}

export function createWorkout(userId: string, input: NewWorkoutInput): string {
  const workoutId = randomUUID();

  getDb().exec("BEGIN");
  try {
    getDb().prepare(
      `INSERT INTO workouts (id, user_id, title, focus, duration_min, notes, performed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      workoutId,
      userId,
      input.title,
      input.focus,
      input.duration_min,
      input.notes.length > 0 ? input.notes : null,
      input.performed_at,
    );

    const insertExercise = getDb().prepare(
      `INSERT INTO workout_exercises (id, workout_id, name, sets, reps, weight_kg, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );

    input.exercises.forEach((exercise, index) => {
      insertExercise.run(
        randomUUID(),
        workoutId,
        exercise.name,
        exercise.sets,
        exercise.reps,
        exercise.weight,
        index,
      );
    });

    getDb().exec("COMMIT");
    return workoutId;
  } catch (error) {
    getDb().exec("ROLLBACK");
    throw error;
  }
}

export function deleteWorkout(userId: string, workoutId: string): boolean {
  const result = getDb()
    .prepare("DELETE FROM workouts WHERE id = ? AND user_id = ?")
    .run(workoutId, userId);
  return result.changes > 0;
}

export function clearWorkouts(userId: string): void {
  getDb().prepare("DELETE FROM workouts WHERE user_id = ?").run(userId);
}

export function countWorkouts(userId: string): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM workouts WHERE user_id = ?")
    .get(userId) as { count: number };
  return Number(row.count);
}

export function getUserStats(workouts: WorkoutWithStats[]): UserStats {
  const currentWeekStart = startOfWeek(new Date());
  const currentWeekKey = toDateKey(currentWeekStart);
  const lastWeekStartKey = toDateKey(addDays(currentWeekStart, -7));

  const thisWeek = workouts.filter((workout) => workout.performed_at >= currentWeekKey);
  const lastWeek = workouts.filter(
    (workout) =>
      workout.performed_at >= lastWeekStartKey && workout.performed_at < currentWeekKey,
  );

  const activeWeeks = new Set(
    workouts.map((workout) => toDateKey(startOfWeek(new Date(`${workout.performed_at}T12:00:00`)))),
  );

  let streakWeeks = 0;
  let cursor = currentWeekStart;
  while (activeWeeks.has(toDateKey(cursor))) {
    streakWeeks += 1;
    cursor = addDays(cursor, -7);
  }

  return {
    thisWeek: thisWeek.length,
    lastWeek: lastWeek.length,
    weeklyVolume: thisWeek.reduce((sum, workout) => sum + workout.volume, 0),
    streakWeeks,
    totalSessions: workouts.length,
    totalVolume: workouts.reduce((sum, workout) => sum + workout.volume, 0),
  };
}

export function getWeeklyVolume(
  workouts: WorkoutWithStats[],
  weeksToShow = 8,
): WeekVolume[] {
  const currentWeekStart = startOfWeek(new Date());

  return Array.from({ length: weeksToShow }, (_, index) => {
    const start = addDays(currentWeekStart, -7 * (weeksToShow - 1 - index));
    const end = addDays(start, 7);
    const startKey = toDateKey(start);
    const endKey = toDateKey(end);
    const bucket = workouts.filter(
      (workout) => workout.performed_at >= startKey && workout.performed_at < endKey,
    );

    return {
      start: startKey,
      label: index === weeksToShow - 1 ? "This wk" : formatShortDate(startKey),
      volume: bucket.reduce((sum, workout) => sum + workout.volume, 0),
      sessions: bucket.length,
    };
  });
}

export function getFocusBreakdown(workouts: WorkoutWithStats[]): FocusBreakdown[] {
  return FOCUSES.map((focus) => {
    const bucket = workouts.filter((workout) => workout.focus === focus);
    return {
      focus,
      sessions: bucket.length,
      volume: bucket.reduce((sum, workout) => sum + workout.volume, 0),
    };
  }).filter((entry) => entry.sessions > 0);
}

export function getTopLifts(userId: string, limit = 5): TopLift[] {
  const rows = getDb()
    .prepare(
      `SELECT we.name AS name, MAX(we.weight_kg) AS weight, MAX(w.performed_at) AS last_performed
       FROM workout_exercises we
       JOIN workouts w ON w.id = we.workout_id
       WHERE w.user_id = ? AND we.weight_kg > 0
       GROUP BY LOWER(we.name)
       ORDER BY weight DESC
       LIMIT ?`,
    )
    .all(userId, limit) as unknown as Array<{
    name: string;
    weight: number;
    last_performed: string;
  }>;

  return rows.map((row) => ({ ...row, weight: Number(row.weight) }));
}

export function listClasses(userId: string): ClassWithBooking[] {
  const rows = getDb()
    .prepare(
      `SELECT c.*,
              COUNT(b.id) AS booked,
              MAX(CASE WHEN b.user_id = ? THEN 1 ELSE 0 END) AS is_booked
       FROM classes c
       LEFT JOIN class_bookings b ON b.class_id = c.id
       GROUP BY c.id
       ORDER BY CASE c.day_of_week WHEN 0 THEN 7 ELSE c.day_of_week END, c.start_time`,
    )
    .all(userId) as unknown as ClassRow[];

  return rows.map((row) => ({
    ...row,
    booked: Number(row.booked),
    is_booked: Boolean(row.is_booked),
  }));
}

export function getUpcomingClasses(
  classes: ClassWithBooking[],
  limit = 3,
): UpcomingClass[] {
  const now = new Date();
  return classes
    .map((gymClass) => ({
      ...gymClass,
      next: nextOccurrence(gymClass.day_of_week, gymClass.start_time, now),
    }))
    .sort((a, b) => a.next.getTime() - b.next.getTime())
    .slice(0, limit);
}

export function countBookings(userId: string): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM class_bookings WHERE user_id = ?")
    .get(userId) as { count: number };
  return Number(row.count);
}

export function toggleBooking(
  userId: string,
  classId: string,
): { booked?: boolean; error?: string } {
  const database = getDb();
  database.exec("BEGIN IMMEDIATE");

  try {
    const existing = database
      .prepare("SELECT id FROM class_bookings WHERE user_id = ? AND class_id = ?")
      .get(userId, classId) as { id: string } | undefined;

    if (existing) {
      database.prepare("DELETE FROM class_bookings WHERE id = ?").run(existing.id);
      database.exec("COMMIT");
      return { booked: false };
    }

    const gymClass = database
      .prepare("SELECT capacity FROM classes WHERE id = ?")
      .get(classId) as { capacity: number } | undefined;
    if (!gymClass) {
      database.exec("COMMIT");
      return { error: "That class no longer exists." };
    }

    const booked = database
      .prepare("SELECT COUNT(*) AS count FROM class_bookings WHERE class_id = ?")
      .get(classId) as { count: number };
    if (Number(booked.count) >= Number(gymClass.capacity)) {
      database.exec("COMMIT");
      return { error: "This class is full." };
    }

    database
      .prepare("INSERT OR IGNORE INTO class_bookings (id, user_id, class_id) VALUES (?, ?, ?)")
      .run(randomUUID(), userId, classId);

    database.exec("COMMIT");
    return { booked: true };
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
