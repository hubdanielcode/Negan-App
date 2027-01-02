"use server";

import { signIn } from "@/auth";

export async function loginWithGoogleAction(): Promise<void> {
  await signIn("google", { redirectTo: "/" });
}
