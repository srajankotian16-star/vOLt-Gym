"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { toggleBooking } from "@/lib/queries";

export async function toggleBookingAction(
  classId: string,
): Promise<{ booked?: boolean; error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Your session expired. Sign in again and retry." };

  const result = toggleBooking(userId, classId);
  revalidatePath("/schedule");
  revalidatePath("/dashboard");
  return result;
}
