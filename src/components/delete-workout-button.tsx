"use client";

import { useState, useTransition } from "react";
import { deleteWorkoutAction } from "@/app/actions/workouts";
import { TrashIcon } from "@/components/icons";

export function DeleteWorkoutButton({ workoutId }: { workoutId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    const confirmed = window.confirm(
      "Delete this workout? Its exercises and volume will be removed from your history. This cannot be undone.",
    );
    if (!confirmed) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteWorkoutAction(workoutId);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="btn border border-line bg-transparent px-4 py-2.5 text-xs text-smoke hover:border-ember/40 hover:bg-ember/5 hover:text-ember disabled:opacity-50"
      >
        <TrashIcon className="h-3.5 w-3.5" />
        {pending ? "Deleting…" : "Delete"}
      </button>
      {error ? <p className="text-[11px] text-ember">{error}</p> : null}
    </div>
  );
}
