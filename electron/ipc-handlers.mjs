import electron from "electron";
import { startGoogleOAuthLoopback } from "./google-oauth-loopback.mjs";

const { ipcMain, shell } = electron;

/* - Registro de Canais IPC - */

export function registerIpcHandlers(editorHostController) {
  ipcMain.handle("negan:editor-status", () => editorHostController.getStatus());
  ipcMain.handle("negan:editor-show", (_event, bounds) => editorHostController.show(bounds));
  ipcMain.handle("negan:editor-hide", () => editorHostController.hide());
  ipcMain.handle("negan:start-google-oauth", () => {
    console.info("[electron] negan:start-google-oauth invoked");
    return startGoogleOAuthLoopback();
  });
  ipcMain.handle("negan:open-external-oauth", async (_event, targetUrl) => {
    const parsed = new URL(String(targetUrl));

    // OAuth do Google deve abrir apenas no navegador do sistema sobre HTTPS (ADR-011 / Regra 05).

    if (parsed.protocol !== "https:" || parsed.hostname !== "accounts.google.com") {
      return { ok: false };
    }

    await shell.openExternal(parsed.toString());

    return { ok: true };
  });
}
