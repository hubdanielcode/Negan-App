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
  const nextBinary = path.join(projectRootDirectory, "node_modules", ".bin", process.platform === "win32" ? "next.cmd" : "next");

  const nextSubcommand = process.env.NEGAN_NEXT_MODE === "production" ? "start" : "dev";

  const childProcess = spawn(nextBinary, [nextSubcommand, "-H", LOOPBACK_HOST, "-p", String(port)], {
    cwd: projectRootDirectory,
    stdio: "inherit",
    shell: process.platform === "win32",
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
