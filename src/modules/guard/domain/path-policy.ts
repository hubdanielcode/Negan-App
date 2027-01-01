import type { FileEntryInfo } from "@/shared/ports";

/* - Listas de Exclusão e Alto Risco - */

const DEFAULT_EXCLUDED_DIRS = new Set([
  ".git",
  "node_modules",
  ".next",
  "dist",
  "build",
  ".turbo",
]);

const SENSITIVE_BASENAME_PATTERNS: readonly RegExp[] = [
  /^\.env$/i,
  /^\.env\.(?!example$|sample$|template$).+/i,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.pfx$/i,
  /\.crt$/i,
  /^id_(?:rsa|ed25519|ecdsa)(?:\.pub)?$/i,
  /^credentials\.json$/i,
  /^service-account.*\.json$/i,
];

const HIGH_RISK_PREFIXES = [".github/", ".husky/", ".vscode/", ".devcontainer/"];

const HIGH_RISK_EXACT_NAMES = new Set([
  "package.json",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "dockerfile",
  ".npmrc",
  ".gitmodules",
  ".gitattributes",
]);

/* - Validação de Caminhos - */

export interface PathValidationResult {
  readonly valid: boolean;
  readonly normalizedPath: string;
  readonly reason?: string;
}

// Garante que o caminho relativo fique estritamente dentro da pasta do projeto e fora do .git (RN02).

export function validateRelativePath(rawPath: string): PathValidationResult {
  if (typeof rawPath !== "string" || rawPath.trim().length === 0) {
    return { valid: false, normalizedPath: "", reason: "EMPTY_PATH" };
  }

  if (rawPath.includes("\0")) {
    return { valid: false, normalizedPath: "", reason: "NULL_BYTE" };
  }

  const slashNormalized = rawPath.replace(/\\/g, "/");

  if (slashNormalized.startsWith("/") || /^[A-Za-z]:/.test(slashNormalized)) {
    return { valid: false, normalizedPath: "", reason: "ABSOLUTE_PATH" };
  }

  const segments = slashNormalized.split("/").filter((seg) => seg.length > 0 && seg !== ".");

  if (segments.length === 0) {
    return { valid: false, normalizedPath: "", reason: "EMPTY_PATH" };
  }

  for (const segment of segments) {
    if (segment === "..") {
      return { valid: false, normalizedPath: "", reason: "PATH_TRAVERSAL" };
    }
  }

  if (segments[0] === ".git") {
    return { valid: false, normalizedPath: "", reason: "GIT_INTERNAL_PATH" };
  }

  return { valid: true, normalizedPath: segments.join("/") };
}

/* - Filtro de Arquivos Sensíveis e Cópia - */

export function isSensitiveRelativePath(
  normalizedPath: string,
  extraPatterns: readonly RegExp[] = [],
): boolean {
  const segments = normalizedPath.split("/");
  const baseName = segments[segments.length - 1] ?? "";

  if (SENSITIVE_BASENAME_PATTERNS.some((pattern) => pattern.test(baseName))) {
    return true;
  }

  return extraPatterns.some(
    (pattern) => pattern.test(normalizedPath) || pattern.test(baseName),
  );
}

export function isDefaultExcludedDirectoryPath(normalizedPath: string): boolean {
  const segments = normalizedPath.split("/");

  return segments.some((segment) => DEFAULT_EXCLUDED_DIRS.has(segment));
}

export interface CopyFilterInput {
  readonly entries: readonly FileEntryInfo[];
  readonly pathGrants?: readonly string[];
  readonly extraSensitivePatterns?: readonly RegExp[];
}

export interface CopyFilterResult {
  readonly allowedPaths: readonly string[];
  readonly excludedSensitive: readonly string[];
  readonly rejectedUnsafe: readonly string[];
}

// Decide quais arquivos entram na cópia de trabalho do contêiner (RF20, RN02, RN07).

export function filterWorkspaceCopyEntries(input: CopyFilterInput): CopyFilterResult {
  const grants = new Set(
    (input.pathGrants ?? [])
      .map((path) => validateRelativePath(path))
      .filter((result) => result.valid)
      .map((result) => result.normalizedPath),
  );

  const allowedPaths: string[] = [];
  const excludedSensitive: string[] = [];
  const rejectedUnsafe: string[] = [];

  for (const entry of input.entries) {
    if (entry.isDirectory) {
      continue;
    }

    const pathCheck = validateRelativePath(entry.relativePath);

    // Links simbólicos, traversal e .git são recusados sempre, mesmo com pathGrants.

    if (!pathCheck.valid || entry.isSymlink) {
      rejectedUnsafe.push(entry.relativePath);
      continue;
    }

    const normalized = pathCheck.normalizedPath;

    if (isDefaultExcludedDirectoryPath(normalized)) {
      continue;
    }

    if (
      isSensitiveRelativePath(normalized, input.extraSensitivePatterns) &&
      !grants.has(normalized)
    ) {
      excludedSensitive.push(normalized);
      continue;
    }

    allowedPaths.push(normalized);
  }

  return { allowedPaths, excludedSensitive, rejectedUnsafe };
}

/* - Classificação de Alto Risco - */

// Sinaliza arquivos de alto risco no diff (CI, scripts, config do editor ou executáveis).

export function isHighRiskDiffPath(
  relativePath: string,
  isExecutable = false,
): boolean {
  if (isExecutable) {
    return true;
  }

  const check = validateRelativePath(relativePath);

  if (!check.valid) {
    return true;
  }

  const lower = check.normalizedPath.toLowerCase();

  if (HIGH_RISK_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
    return true;
  }

  const segments = lower.split("/");
  const baseName = segments[segments.length - 1] ?? "";

  return HIGH_RISK_EXACT_NAMES.has(baseName);
}
