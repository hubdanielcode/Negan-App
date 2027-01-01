import net from "node:net";

/* - Rede Local e Token de Sessão - */

export const LOOPBACK_HOST = "127.0.0.1";

// Gera token único por sessão para impedir que outros processos locais acessem o editor (Regra 07).

export function generateSessionToken() {
  const bytes = new Uint8Array(32);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function allocateRandomLoopbackPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.unref();
    server.on("error", reject);

    server.listen(0, LOOPBACK_HOST, () => {
      const address = server.address();
      const port = typeof address === "object" && address !== null ? address.port : 0;

      server.close(() => resolve(port));
    });
  });
}

export async function waitForHttpReady(targetUrl, timeoutMilliseconds = 30_000) {
  const deadline = Date.now() + timeoutMilliseconds;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(targetUrl, { signal: AbortSignal.timeout(1500) });

      if (response.status < 500) {
        return true;
      }
    } catch {
      // Servidor ainda iniciando; aguarda próxima tentativa.
    }

    await new Promise((resolve) => setTimeout(resolve, 350));
  }

  return false;
}
