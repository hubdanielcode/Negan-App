"use server";

import { signOut } from "@/auth";

export async function logoutAction(): Promise<{ ok: boolean }> {
  await signOut({ redirect: false });

  return { ok: true };
}
