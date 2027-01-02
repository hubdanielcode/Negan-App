const { contextBridge, ipcRenderer } = require("electron");

/* - Preload Mínimo (Context Isolation + Sandbox) - */

// Preload em sandbox: true exige CommonJS (.cjs) para expor a ponte com segurança.

contextBridge.exposeInMainWorld("neganDesktop", {
  getEditorStatus: () => ipcRenderer.invoke("negan:editor-status"),
  showEditor: (bounds) => ipcRenderer.invoke("negan:editor-show", bounds),
  hideEditor: () => ipcRenderer.invoke("negan:editor-hide"),
  startGoogleOAuth: () => ipcRenderer.invoke("negan:start-google-oauth"),
  openExternalOAuth: (targetUrl) => ipcRenderer.invoke("negan:open-external-oauth", targetUrl),
});
