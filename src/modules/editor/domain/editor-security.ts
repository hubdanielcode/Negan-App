/* - Segurança e Endereçamento do Editor Host - */

export const LOOPBACK_HOST = "127.0.0.1";

// Gera token único por sessão para impedir que outros processos locais acessem o editor (Regra 07).

export function generateEditorSessionToken(): string {
  const bytes = new Uint8Array(32);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Restringe a WebContentsView à origem local exata do openvscode-server (Regra 01).

export function isAllowedEditorUrl(rawUrl: string, expectedOrigin: string): boolean {
  try {
    const parsed = new URL(rawUrl);

    if (parsed.protocol !== "http:" || parsed.hostname !== LOOPBACK_HOST) {
      return false;
    }

    return parsed.origin === expectedOrigin;
  } catch {
    return false;
  }
}

export function buildEditorUrl(port: number, token: string, folderPath?: string): string {
  const base = new URL(`http://${LOOPBACK_HOST}:${port}/`);

  base.searchParams.set("tkn", token);

  if (folderPath && folderPath.trim().length > 0) {
    base.searchParams.set("folder", folderPath);
  }

  return base.toString();
}
