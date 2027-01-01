# Deterministic pre-commit verification for Negan.
# Run from the project root. Exits 0 only if all checks pass.
$ErrorActionPreference = "Stop"

Write-Output "== 1/4 Secret & .env check =="
$staged = git diff --cached --name-only
$badEnv = $staged | Where-Object { $_ -match '(^|/)\.env($|\.)' -and $_ -notmatch '\.env\.example$' }
if ($badEnv) {
  Write-Output "FAIL: A .env file is staged ($badEnv)! Run: git reset HEAD .env"
  exit 1
}
Write-Output "OK: No .env files staged."

Write-Output "== 2/4 File size limit check (max 500 lines in src/) =="
$oversized = Get-ChildItem -Path "src" -Recurse -Include *.ts,*.tsx,*.js,*.jsx,*.css |
  Where-Object { $_.FullName -notmatch '\\src\\prisma\\generated\\' } |
  ForEach-Object {
    $lines = (Get-Content -LiteralPath $_.FullName | Measure-Object -Line).Lines
    if ($lines -gt 500) { "$($_.FullName) ($lines lines)" }
  }
if ($oversized) {
  Write-Output "FAIL: Files in src/ exceed 500 lines (Regra 02):"
  $oversized | ForEach-Object { Write-Output "  - $_" }
  exit 1
}
Write-Output "OK: All files in src/ are <= 500 lines."

Write-Output "== 3/4 Typecheck =="
npm run typecheck
if ($LASTEXITCODE -ne 0) {
  Write-Output "FAIL: TypeScript typecheck failed."
  exit 1
}

Write-Output "== 4/4 Unit tests (Vitest) =="
npm test
if ($LASTEXITCODE -ne 0) {
  Write-Output "FAIL: Unit tests failed."
  exit 1
}

Write-Output "ALL CHECKS PASSED."
exit 0
