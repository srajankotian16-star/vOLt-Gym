"use client";

import { useState, useTransition } from "react";
import { toggleBookingAction } from "@/app/actions/bookings";
import { CheckIcon } from "@/components/icons";

export function BookingForm({
  classId,
  isBooked,
  full,
  past,
}: {
  classId: string;
  isBooked: boolean;
  full: boolean;
  past: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await toggleBookingAction(classId);
      if (result.error) setError(result.error);
    });
  }

  if (past) {
    return (
      <span className="inline-flex items-center rounded-full border border-line px-4 py-2 text-[11px] text-white/30">
        Done
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending || (full && !isBooked)}
        title={isBooked ? "Cancel booking" : undefined}
        className={`btn px-4 py-2 text-[11px] ${
          isBooked
            ? "border border-volt/40 bg-volt/10 text-volt hover:bg-volt/15"
            : "btn-outline"
        } disabled:opacity-50`}
      >
        {isBooked ? (
          <>
            <CheckIcon className="h-3.5 w-3.5" />
            {pending ? "Updating…" : "Booked"}
          </>
        ) : full ? (
          "Full"
        ) : pending ? (
          "Booking…"
        ) : (
          "Book"
        )}
      </button>
      {error ? <p className="text-[10px] text-ember">{error}</p> : null}
    </div>
  );
}
