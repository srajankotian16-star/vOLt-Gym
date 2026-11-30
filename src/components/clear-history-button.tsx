"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { clearHistoryAction } from "@/app/actions/workouts";
import { TrashIcon } from "@/components/icons";

export function ClearHistoryButton({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleClear() {
    const confirmed = window.confirm(
      "Delete your entire workout history? All sessions, exercises and volume data will be removed. This cannot be undone.",
    );
    if (!confirmed) return;

    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await clearHistoryAction();
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessage("Workout history cleared.");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleClear}
        disabled={disabled || pending}
        className="btn border border-ember/25 bg-transparent px-4 py-2.5 text-xs text-ember hover:bg-ember/5 disabled:opacity-40"
      >
        <TrashIcon className="h-3.5 w-3.5" />
        {pending ? "Clearing…" : "Clear history"}
      </button>
      {message ? <p className="text-[10px] text-volt">{message}</p> : null}
      {error ? <p className="text-[10px] text-ember">{error}</p> : null}
    </div>
  );
}
