import { auth } from "@/auth";
import { NeganShell } from "@/components/layout/negan-shell";

/* - Página Inicial - */

export default async function HomePage() {
  const session = await auth();
  const initialAuthenticated = Boolean(session?.user?.id);
  const googleOAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <NeganShell
      initialAuthenticated={initialAuthenticated}
      googleOAuthEnabled={googleOAuthEnabled}
    />
  );
}
