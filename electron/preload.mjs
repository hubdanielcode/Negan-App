import { contextBridge, ipcRenderer } from "electron";

/* - Preload Mínimo (Context Isolation + Sandbox) - */

// Expõe apenas os canais estritamente necessários para a UI controlar a WebContentsView e OAuth.

contextBridge.exposeInMainWorld("neganDesktop", {
  getEditorStatus: () => ipcRenderer.invoke("negan:editor-status"),
  showEditor: (bounds) => ipcRenderer.invoke("negan:editor-show", bounds),
  hideEditor: () => ipcRenderer.invoke("negan:editor-hide"),
  startGoogleOAuth: () => ipcRenderer.invoke("negan:start-google-oauth"),
  openExternalOAuth: (targetUrl) => ipcRenderer.invoke("negan:open-external-oauth", targetUrl),
});
