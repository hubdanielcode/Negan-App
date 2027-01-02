export interface EditorBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GoogleOAuthLoopbackResult {
  ok: boolean;
  code?: string;
  codeVerifier?: string;
  redirectUri?: string;
}

export interface NeganDesktopBridge {
  getEditorStatus: () => Promise<{ available: boolean; url?: string }>;
  showEditor: (bounds: EditorBounds) => Promise<{ available: boolean }>;
  hideEditor: () => Promise<{ ok: boolean }>;
  startGoogleOAuth: () => Promise<GoogleOAuthLoopbackResult>;
  openExternalOAuth: (targetUrl: string) => Promise<{ ok: boolean }>;
}

declare global {
  interface Window {
    neganDesktop?: NeganDesktopBridge;
  }
}

export {};
