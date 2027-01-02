import path from "node:path";
import { fileURLToPath } from "node:url";
import electron from "electron";

const { app, BrowserWindow } = electron;
import { createEditorHostController } from "./editor-host.mjs";
import { registerIpcHandlers } from "./ipc-handlers.mjs";
import { startLocalNextServer } from "./next-server.mjs";

/* - Orquestrador do Processo Principal - */

try {
  process.loadEnvFile?.();
} catch {
  // Ignora quando as variáveis já vêm do ambiente do sistema.
}

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRootDirectory = path.resolve(currentDirectory, "..");

const editorHostController = createEditorHostController(projectRootDirectory);
let stopNextServer = () => {};

async function createMainWindow() {
  const nextServer = await startLocalNextServer(projectRootDirectory);
  stopNextServer = nextServer.stop;

  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: "#0d0d0d",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(currentDirectory, "preload.cjs"),
    },
  });

  // Impede abertura de popups arbitrários dentro do Electron (GEMINI.md seção 5).

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  editorHostController.attachToWindow(mainWindow);

  await mainWindow.loadURL(nextServer.url);
}

function cleanupProcesses() {
  editorHostController.stop();
  stopNextServer();
}

app.whenReady().then(async () => {
  registerIpcHandlers(editorHostController);
  await createMainWindow();
});

app.on("before-quit", cleanupProcesses);

app.on("window-all-closed", () => {
  cleanupProcesses();

  if (process.platform !== "darwin") {
    app.quit();
  }
});
