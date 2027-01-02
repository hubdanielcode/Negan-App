import { spawn } from "node:child_process";
import electron from "electron";

const { WebContentsView } = electron;
import { allocateRandomLoopbackPort, generateSessionToken, LOOPBACK_HOST } from "./loopback-network.mjs";

/* - Controlador do Editor Host (openvscode-server) - */

export function createEditorHostController(projectRootDirectory) {
  let editorView = null;
  let editorHostProcess = null;
  let editorOrigin = null;
  let editorSessionUrl = null;

  function attachToWindow(windowInstance) {
    editorView = new WebContentsView({
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    // Bloqueia novas janelas e restringe navegação à origem local do Editor Host (Regra 01).

    editorView.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    editorView.webContents.on("will-navigate", (event, targetUrl) => {
      try {
        const parsed = new URL(targetUrl);

        if (parsed.origin !== editorOrigin) {
          event.preventDefault();
        }
      } catch {
        event.preventDefault();
      }
    });

    editorView.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    windowInstance.contentView.addChildView(editorView);
  }

  async function startProcess(workspaceFolder) {
    const port = await allocateRandomLoopbackPort();
    const token = generateSessionToken();
    const openVsCodeBinary = process.env.OPENVSCODE_SERVER_BIN;

    const executable = openVsCodeBinary || (process.platform === "win32" ? "code.cmd" : "code");
    const argumentsList = openVsCodeBinary
      ? ["--host", LOOPBACK_HOST, "--port", String(port), "--connection-token", token]
      : ["serve-web", "--host", LOOPBACK_HOST, "--port", String(port), "--connection-token", token];

    const useCmdWrapper = process.platform === "win32" && executable.toLowerCase().endsWith(".cmd");
    const spawnCommand = useCmdWrapper ? "cmd.exe" : executable;
    const spawnArgs = useCmdWrapper ? ["/d", "/c", executable, ...argumentsList] : argumentsList;

    editorHostProcess = spawn(spawnCommand, spawnArgs, {
      cwd: projectRootDirectory,
      stdio: "ignore",

      // Ambiente mínimo impede que credenciais do processo principal vazem para extensões do editor.

      env: {
        PATH: process.env.PATH,
        SystemRoot: process.env.SystemRoot,
        APPDATA: process.env.APPDATA,
        LOCALAPPDATA: process.env.LOCALAPPDATA,
        USERPROFILE: process.env.USERPROFILE,
        TEMP: process.env.TEMP,
        TMP: process.env.TMP,
      },
    });

    editorOrigin = `http://${LOOPBACK_HOST}:${port}`;

    const url = new URL(`${editorOrigin}/`);
    url.searchParams.set("tkn", token);

    if (workspaceFolder) {
      url.searchParams.set("folder", workspaceFolder);
    }

    editorSessionUrl = url.toString();

    return editorSessionUrl;
  }

  async function show(bounds) {
    if (!editorView) {
      return { available: false };
    }

    if (!editorSessionUrl) {
      const url = await startProcess(projectRootDirectory);
      await editorView.webContents.loadURL(url);
    }

    editorView.setBounds({
      x: Math.max(0, Math.trunc(bounds?.x ?? 244)),
      y: Math.max(0, Math.trunc(bounds?.y ?? 48)),
      width: Math.max(0, Math.trunc(bounds?.width ?? 800)),
      height: Math.max(0, Math.trunc(bounds?.height ?? 600)),
    });

    return { available: true };
  }

  function hide() {
    if (editorView) {
      editorView.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    }

    return { ok: true };
  }

  function getStatus() {
    return {
      available: Boolean(editorSessionUrl),
      url: editorSessionUrl ?? undefined,
    };
  }

  function stop() {
    if (editorHostProcess && !editorHostProcess.killed) {
      editorHostProcess.kill();
      editorHostProcess = null;
    }
  }

  return {
    attachToWindow,
    getStatus,
    hide,
    show,
    stop,
  };
}
