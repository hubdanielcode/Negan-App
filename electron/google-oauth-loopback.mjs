import crypto from "node:crypto";
import http from "node:http";
import electron from "electron";
import { LOOPBACK_HOST } from "./loopback-network.mjs";

const { shell } = electron;

const OAUTH_TIMEOUT_MILLISECONDS = 120_000;

/* - Fluxo Google OAuth Loopback + PKCE (ADR-011 / Regra 05) - */

function generateRandomBase64Url(byteLength) {
  const bytes = new Uint8Array(byteLength);

  globalThis.crypto.getRandomValues(bytes);

  return Buffer.from(bytes).toString("base64url");
}

function createPkceChallenge(codeVerifier) {
  return crypto.createHash("sha256").update(codeVerifier).digest("base64url");
}

function renderCallbackPage(success) {
  const title = success ? "Login concluído" : "Não foi possível concluir o login";
  const body = success
    ? "Autenticação recebida. Você já pode fechar esta aba e voltar para o Negan."
    : "O retorno de autenticação é inválido ou expirou. Feche esta aba e tente novamente no Negan.";

  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family:system-ui,sans-serif;background:#0d0d0d;color:#f5f5f5;display:grid;place-items:center;min-height:100vh;margin:0;">
  <main style="max-width:420px;padding:24px;border:1px solid #262626;border-radius:12px;background:#141414;">
    <h1 style="margin:0 0 8px;font-size:18px;">${title}</h1>
    <p style="margin:0;color:#a3a3a3;line-height:1.5;">${body}</p>
  </main>
</body>
</html>`;
}

export async function startGoogleOAuthLoopback() {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return { ok: false };
  }

  const state = generateRandomBase64Url(32);
  const codeVerifier = generateRandomBase64Url(48);
  const codeChallenge = createPkceChallenge(codeVerifier);

  return new Promise((resolve) => {
    let settled = false;
    let timeoutHandle = null;

    const server = http.createServer((request, response) => {
      if (!request.url) {
        response.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        response.end(renderCallbackPage(false));
        return;
      }

      const parsedUrl = new URL(request.url, `http://${LOOPBACK_HOST}`);

      if (parsedUrl.pathname !== "/callback") {
        response.writeHead(404);
        response.end();
        return;
      }

      const returnedState = parsedUrl.searchParams.get("state");
      const code = parsedUrl.searchParams.get("code");
      const oauthError = parsedUrl.searchParams.get("error");

      const validState = returnedState !== null && returnedState === state;

      if (oauthError || !validState || !code) {
        response.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        response.end(renderCallbackPage(false));
        finish({ ok: false });
        return;
      }

      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(renderCallbackPage(true));
      finish({ ok: true, code, codeVerifier, redirectUri });
    });

    let redirectUri = "";

    function finish(result) {
      if (settled) {
        return;
      }

      settled = true;

      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }

      server.close();
      resolve(result);
    }

    server.on("error", () => finish({ ok: false }));

    server.listen(0, LOOPBACK_HOST, async () => {
      const address = server.address();
      const port = typeof address === "object" && address !== null ? address.port : 0;

      if (!port) {
        finish({ ok: false });
        return;
      }

      redirectUri = `http://${LOOPBACK_HOST}:${port}/callback`;

      const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      authorizationUrl.searchParams.set("client_id", clientId);
      authorizationUrl.searchParams.set("redirect_uri", redirectUri);
      authorizationUrl.searchParams.set("response_type", "code");
      authorizationUrl.searchParams.set("scope", "openid email profile");
      authorizationUrl.searchParams.set("state", state);
      authorizationUrl.searchParams.set("code_challenge", codeChallenge);
      authorizationUrl.searchParams.set("code_challenge_method", "S256");

      timeoutHandle = setTimeout(() => finish({ ok: false }), OAUTH_TIMEOUT_MILLISECONDS);

      try {
        await shell.openExternal(authorizationUrl.toString());
      } catch {
        finish({ ok: false });
      }
    });
  });
}
