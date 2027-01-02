const HANDOFF_TTL_MILLISECONDS = 30_000;

interface HandoffEntry {
  userId: string;
  expiresAt: number;
}

const pendingHandoffs = new Map<string, HandoffEntry>();

/* - Token de Uso Único para Handoff OAuth Loopback (Regra 07) - */

async function hashHandoffToken(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(token);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function generateSecureToken(): string {
  const bytes = new Uint8Array(32);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function pruneExpiredEntries(now: number): void {
  for (const [key, entry] of pendingHandoffs.entries()) {
    if (entry.expiresAt <= now) {
      pendingHandoffs.delete(key);
    }
  }
}

export async function createGoogleLoopbackHandoff(userId: string, now: number = Date.now()): Promise<string> {
  pruneExpiredEntries(now);

  const rawToken = generateSecureToken();
  const tokenHash = await hashHandoffToken(rawToken);

  pendingHandoffs.set(tokenHash, {
    userId,
    expiresAt: now + HANDOFF_TTL_MILLISECONDS,
  });

  return rawToken;
}

export async function consumeGoogleLoopbackHandoff(
  rawToken: string,
  now: number = Date.now(),
): Promise<string | null> {
  if (!rawToken) {
    return null;
  }

  pruneExpiredEntries(now);

  const tokenHash = await hashHandoffToken(rawToken);
  const entry = pendingHandoffs.get(tokenHash);

  if (!entry) {
    return null;
  }

  pendingHandoffs.delete(tokenHash);

  if (entry.expiresAt <= now) {
    return null;
  }

  return entry.userId;
}
