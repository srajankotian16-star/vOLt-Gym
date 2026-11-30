import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { addDays, toDateKey } from "@/lib/date";
import type { Focus } from "@/lib/types";

export const DEMO_USER_ID = "user_demo";
export const DEMO_EMAIL = "demo@voltgym.app";
export const DEMO_NAME = "Alex Carter";

const globalForDb = globalThis as unknown as { __voltDb?: DatabaseSync };

function createDatabase(): DatabaseSync {
  const dataDir = process.env.GYM_DATA_DIR ?? path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });

  const database = new DatabaseSync(path.join(dataDir, "gym.db"));
  database.exec("PRAGMA busy_timeout = 5000;");
  database.exec("PRAGMA journal_mode = WAL;");
  database.exec("PRAGMA foreign_keys = ON;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT,
      image TEXT,
      provider TEXT NOT NULL DEFAULT 'demo',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      focus TEXT NOT NULL,
      duration_min INTEGER NOT NULL DEFAULT 45,
      notes TEXT,
      performed_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS workout_exercises (
      id TEXT PRIMARY KEY,
      workout_id TEXT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sets INTEGER NOT NULL,
      reps INTEGER NOT NULL,
      weight_kg REAL NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      coach TEXT NOT NULL,
      day_of_week INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      duration_min INTEGER NOT NULL,
      intensity TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS class_bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, class_id)
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts (user_id, performed_at DESC);
    CREATE INDEX IF NOT EXISTS idx_exercises_workout ON workout_exercises (workout_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON class_bookings (user_id);
  `);

  seedClasses(database);
  seedDemoData(database);

  return database;
}

function seedClasses(database: DatabaseSync): void {
  const row = database.prepare("SELECT COUNT(*) AS count FROM classes").get() as { count: number };
  if (row.count > 0) return;

  const classes: Array<[string, string, string, number, string, number, string, number, string]> = [
    [
      "class_mon_0600",
      "Strength Foundations",
      "Maya Chen",
      1,
      "06:00",
      45,
      "All levels",
      12,
      "Barbell basics, tempo squats and pressing technique for every level.",
    ],
    [
      "class_mon_1830",
      "HIIT Burn",
      "Dre Okafor",
      1,
      "18:30",
      45,
      "High",
      16,
      "Short intervals, big output. Sled pushes, bikes and bodyweight finishers.",
    ],
    [
      "class_tue_0700",
      "Mobility Flow",
      "Nina Patel",
      2,
      "07:00",
      40,
      "Low",
      12,
      "Hips, shoulders and spine. Start the day moving better than you arrived.",
    ],
    [
      "class_tue_1900",
      "Powerlifting Club",
      "Maya Chen",
      2,
      "19:00",
      60,
      "Moderate",
      10,
      "Squat, bench and deadlift practice with coaching on all three lifts.",
    ],
    [
      "class_wed_0600",
      "Engine Room",
      "Dre Okafor",
      3,
      "06:00",
      45,
      "High",
      14,
      "Rowing, ski erg and kettlebell intervals to build an aerobic engine.",
    ],
    [
      "class_wed_1830",
      "Upper Body Builder",
      "Jordan Reyes",
      3,
      "18:30",
      50,
      "Moderate",
      12,
      "Chest, back and arms with a focus on quality reps and progressive overload.",
    ],
    [
      "class_thu_1900",
      "Boxing Basics",
      "Lena Brooks",
      4,
      "19:00",
      50,
      "High",
      16,
      "Stance, footwork and combinations. No experience needed, wraps provided.",
    ],
    [
      "class_fri_1730",
      "Full Body Circuit",
      "Jordan Reyes",
      5,
      "17:30",
      45,
      "High",
      16,
      "Six stations, three rounds. The best way to end the working week.",
    ],
    [
      "class_sat_0900",
      "Weekend Warrior",
      "Lena Brooks",
      6,
      "09:00",
      60,
      "Moderate",
      20,
      "Partner carries, loaded relays and a finisher. Bring a friend.",
    ],
    [
      "class_sun_1000",
      "Yoga & Recovery",
      "Nina Patel",
      0,
      "10:00",
      60,
      "Low",
      15,
      "Slow flow, long holds and breathing work to reset for the week ahead.",
    ],
  ];

  const insert = database.prepare(
    `INSERT OR IGNORE INTO classes (id, name, coach, day_of_week, start_time, duration_min, intensity, capacity, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  database.exec("BEGIN IMMEDIATE");
  try {
    const current = database.prepare("SELECT COUNT(*) AS count FROM classes").get() as {
      count: number;
    };
    if (current.count === 0) {
      for (const gymClass of classes) insert.run(...gymClass);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

interface SeedTemplate {
  title: string;
  focus: Focus;
  duration: number;
  notes: string;
  exercises: Array<[string, number, number, number]>;
}

function seedDemoData(database: DatabaseSync): void {
  const seeded = database
    .prepare("SELECT value FROM app_meta WHERE key = 'demo_seed_version'")
    .get() as { value: string } | undefined;
  if (seeded) return;

  const templates: SeedTemplate[] = [
    {
      title: "Push Day",
      focus: "Push",
      duration: 65,
      notes: "Bench press moved well. Added a rep on the last set and stayed tight through the pause.",
      exercises: [
        ["Barbell Bench Press", 4, 8, 80],
        ["Incline Dumbbell Press", 3, 10, 28],
        ["Cable Fly", 3, 12, 15],
        ["Triceps Pushdown", 3, 12, 25],
      ],
    },
    {
      title: "Leg Day",
      focus: "Legs",
      duration: 70,
      notes: "Squats felt heavy but clean. Depth was consistent and knees tracked well.",
      exercises: [
        ["Back Squat", 5, 5, 110],
        ["Romanian Deadlift", 3, 8, 90],
        ["Leg Press", 3, 10, 160],
        ["Standing Calf Raise", 4, 15, 60],
      ],
    },
    {
      title: "Pull Day",
      focus: "Pull",
      duration: 60,
      notes: "Deadlift single at 140kg. Rows stayed strict, no body english on the last set.",
      exercises: [
        ["Deadlift", 4, 5, 125],
        ["Barbell Row", 4, 8, 70],
        ["Lat Pulldown", 3, 10, 55],
        ["Face Pull", 3, 15, 20],
      ],
    },
    {
      title: "Full Body",
      focus: "Full Body",
      duration: 55,
      notes: "Short on time, kept rest under 90 seconds. Farmers carries were the highlight.",
      exercises: [
        ["Front Squat", 4, 6, 75],
        ["Incline Bench Press", 4, 8, 60],
        ["Chin-Up", 3, 8, 0],
        ["Farmer Carry", 3, 1, 40],
      ],
    },
    {
      title: "Engine Room",
      focus: "Conditioning",
      duration: 40,
      notes: "Row intervals. Heart rate sat in zone four for most of the session.",
      exercises: [
        ["Rowing Machine", 1, 20, 0],
        ["Kettlebell Swing", 5, 20, 24],
        ["Burpee", 4, 15, 0],
        ["Plank", 3, 60, 0],
      ],
    },
    {
      title: "Upper Body",
      focus: "Full Body",
      duration: 60,
      notes: "Shoulder felt good. Kept overhead pressing light and focused on control.",
      exercises: [
        ["Overhead Press", 4, 8, 50],
        ["Pull-Up", 4, 6, 0],
        ["Dumbbell Row", 3, 10, 30],
        ["Dumbbell Curl", 3, 12, 16],
      ],
    },
    {
      title: "Mobility Reset",
      focus: "Mobility",
      duration: 35,
      notes: "Recovery day. Hips and shoulders finally loosened up after a long week.",
      exercises: [
        ["Hip Mobility Flow", 3, 10, 0],
        ["Thoracic Rotation", 3, 10, 0],
        ["Foam Rolling", 1, 15, 0],
        ["Yoga Flow", 1, 20, 0],
      ],
    },
    {
      title: "Legs & Core",
      focus: "Legs",
      duration: 65,
      notes: "Paused squats on the last two sets. Split squats were humbling.",
      exercises: [
        ["Paused Back Squat", 4, 5, 100],
        ["Bulgarian Split Squat", 3, 10, 30],
        ["Leg Curl", 3, 12, 45],
        ["Hanging Leg Raise", 3, 12, 0],
      ],
    },
  ];

  const offsets = [0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25, 28, 30, 32, 35, 38, 42];
  const today = new Date();

  database.exec("BEGIN IMMEDIATE");
  try {
    const seededInside = database
      .prepare("SELECT value FROM app_meta WHERE key = 'demo_seed_version'")
      .get() as { value: string } | undefined;

    if (seededInside) {
      database.exec("COMMIT");
      return;
    }

    database
      .prepare(
        `INSERT OR IGNORE INTO users (id, email, name, image, provider, created_at)
         VALUES (?, ?, ?, NULL, 'demo', datetime('now', '-120 days'))`,
      )
      .run(DEMO_USER_ID, DEMO_EMAIL, DEMO_NAME);

    const insertWorkout = database.prepare(
      `INSERT INTO workouts (id, user_id, title, focus, duration_min, notes, performed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    );
    const insertExercise = database.prepare(
      `INSERT INTO workout_exercises (id, workout_id, name, sets, reps, weight_kg, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );

    offsets.forEach((offset, index) => {
      const template = templates[index % templates.length];
      const workoutId = `seed-${index + 1}`;
      const performedAt = toDateKey(addDays(today, -offset));

      insertWorkout.run(
        workoutId,
        DEMO_USER_ID,
        template.title,
        template.focus,
        template.duration,
        template.notes,
        performedAt,
      );

      template.exercises.forEach(([name, sets, reps, weight], position) => {
        insertExercise.run(
          randomUUID(),
          workoutId,
          name,
          sets,
          reps,
          weight,
          position,
        );
      });
    });

    const insertBooking = database.prepare(
      `INSERT OR IGNORE INTO class_bookings (id, user_id, class_id) VALUES (?, ?, ?)`,
    );
    insertBooking.run("booking-demo-1", DEMO_USER_ID, "class_wed_1830");
    insertBooking.run("booking-demo-2", DEMO_USER_ID, "class_sat_0900");

    database
      .prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('demo_seed_version', '1')")
      .run();
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__voltDb) {
    globalForDb.__voltDb = createDatabase();
  }
  return globalForDb.__voltDb;
}
