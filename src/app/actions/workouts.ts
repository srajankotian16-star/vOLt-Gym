"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { parseDateKey, toDateKey } from "@/lib/date";
import { clearWorkouts, createWorkout, deleteWorkout } from "@/lib/queries";
import { FOCUSES } from "@/lib/types";

export interface WorkoutFormState {
  error?: string;
}

const exerciseSchema = z.object({
  name: z.string().trim().min(2, "Every exercise needs a name.").max(80),
  sets: z.coerce
    .number()
    .int()
    .min(1, "Sets must be at least 1.")
    .max(20, "Sets cannot exceed 20."),
  reps: z.coerce
    .number()
    .int()
    .min(1, "Reps must be at least 1.")
    .max(200, "Reps cannot exceed 200."),
  weight: z.coerce
    .number()
    .min(0, "Weight cannot be negative.")
    .max(1000, "Weight cannot exceed 1000 kg."),
});

const workoutSchema = z.object({
  title: z.string().trim().min(2, "Give the session a title.").max(80),
  focus: z.enum(FOCUSES),
  performed_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date."),
  duration_min: z.coerce
    .number()
    .int()
    .min(5, "A session needs at least 5 minutes.")
    .max(300),
  notes: z.string().trim().max(500, "Notes are limited to 500 characters.").default(""),
  exercises: z
    .array(exerciseSchema)
    .min(1, "Add at least one exercise.")
    .max(20, "A session can have at most 20 exercises."),
});

function revalidateWorkoutViews() {
  revalidatePath("/dashboard");
  revalidatePath("/workouts");
  revalidatePath("/progress");
}

export async function createWorkoutAction(
  _previousState: WorkoutFormState,
  formData: FormData,
): Promise<WorkoutFormState> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Your session expired. Sign in again and retry." };

  let exercises: unknown;
  try {
    exercises = JSON.parse(String(formData.get("exercises") ?? "[]"));
  } catch {
    return { error: "Could not read the exercise rows. Please try again." };
  }

  const parsed = workoutSchema.safeParse({
    title: formData.get("title"),
    focus: formData.get("focus"),
    performed_at: formData.get("performed_at"),
    duration_min: formData.get("duration_min"),
    notes: formData.get("notes") ?? "",
    exercises,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  const performedDate = parseDateKey(parsed.data.performed_at);
  if (Number.isNaN(performedDate.getTime()) || toDateKey(performedDate) !== parsed.data.performed_at) {
    return { error: "Pick a valid workout date." };
  }
  if (parsed.data.performed_at > toDateKey(new Date())) {
    return { error: "Workout date cannot be in the future." };
  }

  let workoutId: string;
  try {
    workoutId = createWorkout(userId, parsed.data);
  } catch (error) {
    console.error("Failed to save workout", error);
    return { error: "Could not save this workout. Please try again." };
  }

  revalidateWorkoutViews();
  redirect(`/workouts/${workoutId}`);
}

export async function deleteWorkoutAction(workoutId: string): Promise<{ error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Your session expired. Sign in again and retry." };

  const deleted = deleteWorkout(userId, workoutId);
  if (!deleted) return { error: "That workout no longer exists." };

  revalidateWorkoutViews();
  redirect("/workouts");
}

export async function clearHistoryAction(): Promise<{ ok?: boolean; error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Your session expired. Sign in again and retry." };

  clearWorkouts(userId);
  revalidateWorkoutViews();
  revalidatePath("/settings");
  return { ok: true };
}
