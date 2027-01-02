import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signIn } from "@/auth";
import { exchangeGoogleLoopbackCode } from "@/modules/auth/application/google-loopback-service";

const OAUTH_STATE_COOKIE = "__Secure-negan.oauth-state";
const OAUTH_VERIFIER_COOKIE = "__Secure-negan.oauth-verifier";

function resolveLoopbackOrigin(requestUrl: string): string {
  const parsed = new URL(requestUrl);
  const port = parsed.port || "3000";

  return `http://127.0.0.1:${port}`;
}

function redirectWithFailure(origin: string) {
  const response = NextResponse.redirect(new URL("/?error=AUTH_FAILED", origin));

  response.cookies.delete(OAUTH_STATE_COOKIE);
  response.cookies.delete(OAUTH_VERIFIER_COOKIE);

  return response;
}

/* - Callback do Google OAuth PKCE para Navegador (npm run dev) - */

export async function GET(request: Request) {
  const origin = resolveLoopbackOrigin(request.url);
  const parsedUrl = new URL(request.url);
  const code = parsedUrl.searchParams.get("code");
  const returnedState = parsedUrl.searchParams.get("state");
  const oauthError = parsedUrl.searchParams.get("error");

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  const codeVerifier = cookieStore.get(OAUTH_VERIFIER_COOKIE)?.value;

  if (
    oauthError ||
    !code ||
    !returnedState ||
    !expectedState ||
    !codeVerifier ||
    returnedState !== expectedState
  ) {
    return redirectWithFailure(origin);
  }

  const redirectUri = `${origin}/api/auth/google-callback`;

  const handoffToken = await exchangeGoogleLoopbackCode({
    code,
    codeVerifier,
    redirectUri,
  });

  if (!handoffToken) {
    return redirectWithFailure(origin);
  }

  cookieStore.delete(OAUTH_STATE_COOKIE);
  cookieStore.delete(OAUTH_VERIFIER_COOKIE);

  await signIn("google-loopback", {
    handoffToken,
    redirectTo: "/",
  });

  return NextResponse.redirect(new URL("/", origin));
}
