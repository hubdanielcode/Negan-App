import { spawn } from "node:child_process";
import path from "node:path";
import { allocateRandomLoopbackPort, LOOPBACK_HOST, waitForHttpReady } from "./loopback-network.mjs";

/* - Servidor Local Next.js - */

export async function startLocalNextServer(projectRootDirectory) {
  if (process.env.NEGAN_UI_URL) {
    return {
      url: process.env.NEGAN_UI_URL,
      stop: () => {},
    };
  }

  const port = await allocateRandomLoopbackPort();
  const nextCliScript = path.join(projectRootDirectory, "node_modules", "next", "dist", "bin", "next");

  const nextSubcommand = process.env.NEGAN_NEXT_MODE === "production" ? "start" : "dev";

  // Executa a CLI do Next.js via binário Node embutido no Electron para evitar shell:true e falhas com espaços no caminho.

  const childProcess = spawn(process.execPath, [nextCliScript, nextSubcommand, "-H", LOOPBACK_HOST, "-p", String(port)], {
    cwd: projectRootDirectory,
    stdio: "inherit",
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
    },
  });

  const localUrl = `http://${LOOPBACK_HOST}:${port}`;
  const ready = await waitForHttpReady(localUrl);

  if (!ready) {
    childProcess.kill();
    throw new Error("LOCAL_NEXT_SERVER_TIMEOUT");
  }

  return {
    url: localUrl,
    stop: () => {
      if (!childProcess.killed) {
        childProcess.kill();
      }
    },
  };
}
