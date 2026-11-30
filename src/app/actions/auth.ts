"use server";

import { signIn, signOut } from "@/auth";

export async function signInWithGoogle() {
  if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) {
    throw new Error("Google sign-in is not configured. Add AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET.");
  }
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function signInWithDemo() {
  if (process.env.DEMO_LOGIN === "false") {
    throw new Error("The demo account is disabled.");
  }
  await signIn("demo", { redirectTo: "/dashboard" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

export async function switchAccountAction() {
  await signOut({ redirectTo: "/login" });
}
