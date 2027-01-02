import crypto from "node:crypto";
import { NextResponse } from "next/server";

const OAUTH_STATE_COOKIE = "__Secure-negan.oauth-state";
const OAUTH_VERIFIER_COOKIE = "__Secure-negan.oauth-verifier";

function generateRandomBase64Url(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);

  globalThis.crypto.getRandomValues(bytes);

  return Buffer.from(bytes).toString("base64url");
}

function resolveLoopbackOrigin(requestUrl: string): string {
  const parsed = new URL(requestUrl);
  const port = parsed.port || "3000";

  return `http://127.0.0.1:${port}`;
}

/* - Início do Google OAuth PKCE para Navegador (npm run dev) - */

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return NextResponse.redirect(new URL("/?error=AUTH_FAILED", resolveLoopbackOrigin(request.url)));
  }

  const origin = resolveLoopbackOrigin(request.url);
  const redirectUri = `${origin}/api/auth/google-callback`;
  const state = generateRandomBase64Url(32);
  const codeVerifier = generateRandomBase64Url(48);
  const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");

  const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizationUrl.searchParams.set("client_id", clientId);
  authorizationUrl.searchParams.set("redirect_uri", redirectUri);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("scope", "openid email profile");
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("code_challenge", codeChallenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorizationUrl);

  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 300,
  };

  response.cookies.set(OAUTH_STATE_COOKIE, state, cookieOptions);
  response.cookies.set(OAUTH_VERIFIER_COOKIE, codeVerifier, cookieOptions);

  return response;
}
