"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition, type FormEvent } from "react";
import { createWorkoutAction, type WorkoutFormState } from "@/app/actions/workouts";
import { PlusIcon, XIcon } from "@/components/icons";
import { formatNumber } from "@/lib/date";
import { FOCUSES } from "@/lib/types";

interface ExerciseRow {
  id: number;
  name: string;
  sets: string;
  reps: string;
  weight: string;
}

const INITIAL_ROWS: ExerciseRow[] = [
  { id: 1, name: "", sets: "4", reps: "8", weight: "" },
  { id: 2, name: "", sets: "3", reps: "10", weight: "" },
  { id: 3, name: "", sets: "3", reps: "12", weight: "" },
];

export function NewWorkoutForm({ today }: { today: string }) {
  const [state, formAction, actionPending] = useActionState<WorkoutFormState, FormData>(
    createWorkoutAction,
    {},
  );
  const [transitionPending, startTransition] = useTransition();
  const pending = actionPending || transitionPending;
  const [rows, setRows] = useState<ExerciseRow[]>(INITIAL_ROWS);
  const nextId = useRef(4);

  // Calling the action directly (rather than through the form's `action` prop) stops React 19
  // from resetting every field when validation fails, so the member keeps their typed session.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  function updateRow(id: number, field: "name" | "sets" | "reps" | "weight", value: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    setRows((current) => [
      ...current,
      { id: nextId.current++, name: "", sets: "3", reps: "10", weight: "" },
    ]);
  }

  function removeRow(id: number) {
    setRows((current) => (current.length === 1 ? current : current.filter((row) => row.id !== id)));
  }

  const totalVolume = rows.reduce((sum, row) => {
    const sets = Number(row.sets) || 0;
    const reps = Number(row.reps) || 0;
    const weight = Number(row.weight) || 0;
    return sum + sets * reps * weight;
  }, 0);

  const exercisesPayload = JSON.stringify(
    rows
      .filter((row) => row.name.trim().length > 0)
      .map((row) => ({
        name: row.name,
        sets: row.sets,
        reps: row.reps,
        weight: row.weight,
      })),
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <input type="hidden" name="exercises" value={exercisesPayload} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">
            Session title
          </label>
          <input
            id="title"
            name="title"
            required
            minLength={2}
            maxLength={80}
            placeholder="Push day — chest & triceps"
            className="field"
          />
        </div>

        <div>
          <label htmlFor="focus" className="label">
            Focus
          </label>
          <select id="focus" name="focus" defaultValue="Push" className="field">
            {FOCUSES.map((focus) => (
              <option key={focus} value={focus} className="bg-coal">
                {focus}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="performed_at" className="label">
            Date
          </label>
          <input
            id="performed_at"
            name="performed_at"
            type="date"
            defaultValue={today}
            max={today}
            required
            className="field"
          />
        </div>

        <div className="sm:col-span-2 sm:max-w-[220px]">
          <label htmlFor="duration_min" className="label">
            Duration (minutes)
          </label>
          <input
            id="duration_min"
            name="duration_min"
            type="number"
            min={5}
            max={300}
            defaultValue={60}
            required
            className="field"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-coal/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-white">Exercises</h2>
            <p className="mt-0.5 text-[11px] text-smoke">
              Sets × reps × load. Bodyweight moves can use 0 kg.
            </p>
          </div>
          <span className="rounded-full border border-volt/25 bg-volt/10 px-3 py-1 text-[10px] font-semibold text-volt">
            {formatNumber(totalVolume)} kg total
          </span>
        </div>

        <div className="mt-5 space-y-2.5">
          {rows.map((row, index) => (
            <div key={row.id} className="rounded-xl border border-line bg-panel/60 p-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_64px_64px_84px_36px] sm:items-center">
                <input
                  aria-label={`Exercise ${index + 1} name`}
                  placeholder={index === 0 ? "Barbell bench press" : "Exercise name"}
                  value={row.name}
                  onChange={(event) => updateRow(row.id, "name", event.target.value)}
                  maxLength={80}
                  className="field col-span-2 !py-2.5 sm:col-span-1"
                />
                <input
                  aria-label={`Exercise ${index + 1} sets`}
                  placeholder="Sets"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={20}
                  value={row.sets}
                  onChange={(event) => updateRow(row.id, "sets", event.target.value)}
                  className="field !py-2.5"
                />
                <input
                  aria-label={`Exercise ${index + 1} reps`}
                  placeholder="Reps"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={200}
                  value={row.reps}
                  onChange={(event) => updateRow(row.id, "reps", event.target.value)}
                  className="field !py-2.5"
                />
                <input
                  aria-label={`Exercise ${index + 1} weight in kilograms`}
                  placeholder="kg"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={1000}
                  step="0.5"
                  value={row.weight}
                  onChange={(event) => updateRow(row.id, "weight", event.target.value)}
                  className="field !py-2.5"
                />
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  disabled={rows.length === 1}
                  aria-label={`Remove exercise ${index + 1}`}
                  className="grid h-10 w-full place-items-center rounded-lg text-smoke transition hover:bg-white/5 hover:text-ember disabled:cursor-not-allowed disabled:opacity-30 sm:w-9"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= 20}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line py-2.5 text-xs font-semibold text-smoke transition hover:border-volt/30 hover:text-volt disabled:opacity-40"
        >
          <PlusIcon className="h-4 w-4" />
          Add exercise
        </button>
      </div>

      <div>
        <label htmlFor="notes" className="label">
          Session notes <span className="normal-case tracking-normal text-white/25">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={500}
          placeholder="How did it feel? Anything to remember for next time?"
          className="field resize-none"
        />
      </div>

      {state.error ? (
        <div className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-xs leading-relaxed text-ember">
          {state.error}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-line pt-6">
        <Link href="/workouts" className="btn btn-ghost px-4 py-2.5">
          Cancel
        </Link>
        <button type="submit" disabled={pending} className="btn btn-primary px-6 py-3">
          {pending ? "Saving…" : "Save workout"}
        </button>
      </div>
    </form>
  );
}
