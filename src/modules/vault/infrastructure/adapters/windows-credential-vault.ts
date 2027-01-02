import "server-only";
import { spawn } from "node:child_process";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { VaultPort } from "@/shared/ports";
import { buildVaultTargetName } from "../../domain/vault-key-policy";

const VAULT_TIMEOUT_MILLISECONDS = 10_000;

/* - Adaptador Windows Credential Manager (VaultPort) - */

const CREDENTIAL_MANAGER_SCRIPT = `
$ErrorActionPreference = 'Stop'
$rawInput = [Console]::In.ReadToEnd()
$payload = $rawInput | ConvertFrom-Json

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class NeganCredMan {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct CREDENTIAL {
    public uint Flags;
    public uint Type;
    public string TargetName;
    public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public uint CredentialBlobSize;
    public IntPtr CredentialBlob;
    public uint Persist;
    public uint AttributeCount;
    public IntPtr Attributes;
    public string TargetAlias;
    public string UserName;
  }

  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CredRead(string target, uint type, int reservedFlag, out IntPtr credentialPtr);

  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CredWrite(ref CREDENTIAL userCredential, uint flags);

  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CredDelete(string target, uint type, int flags);

  [DllImport("advapi32.dll")]
  public static extern void CredFree(IntPtr cred);

  public static string ReadSecret(string target) {
    IntPtr ptr;
    if (!CredRead(target, 1, 0, out ptr)) {
      int err = Marshal.GetLastWin32Error();
      if (err == 1168) return null;
      throw new System.ComponentModel.Win32Exception(err);
    }
    try {
      CREDENTIAL cred = (CREDENTIAL)Marshal.PtrToStructure(ptr, typeof(CREDENTIAL));
      if (cred.CredentialBlobSize == 0 || cred.CredentialBlob == IntPtr.Zero) return "";
      byte[] bytes = new byte[cred.CredentialBlobSize];
      Marshal.Copy(cred.CredentialBlob, bytes, 0, (int)cred.CredentialBlobSize);
      return Encoding.Unicode.GetString(bytes);
    } finally {
      CredFree(ptr);
    }
  }

  public static void WriteSecret(string target, string secret) {
    byte[] bytes = Encoding.Unicode.GetBytes(secret);
    IntPtr blob = Marshal.AllocCoTaskMem(bytes.Length);
    try {
      Marshal.Copy(bytes, 0, blob, bytes.Length);
      CREDENTIAL cred = new CREDENTIAL {
        Type = 1,
        TargetName = target,
        UserName = "negan",
        CredentialBlobSize = (uint)bytes.Length,
        CredentialBlob = blob,
        Persist = 2
      };
      if (!CredWrite(ref cred, 0)) {
        throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error());
      }
    } finally {
      Marshal.FreeCoTaskMem(blob);
    }
  }

  public static void DeleteSecret(string target) {
    if (!CredDelete(target, 1, 0)) {
      int err = Marshal.GetLastWin32Error();
      if (err == 1168) return;
      throw new System.ComponentModel.Win32Exception(err);
    }
  }
}
"@

if ($payload.action -eq 'get') {
  $secret = [NeganCredMan]::ReadSecret($payload.target)
  @{ found = ($null -ne $secret); value = $secret } | ConvertTo-Json -Compress
} elseif ($payload.action -eq 'set') {
  [NeganCredMan]::WriteSecret($payload.target, $payload.value)
  @{ ok = $true } | ConvertTo-Json -Compress
} elseif ($payload.action -eq 'delete') {
  [NeganCredMan]::DeleteSecret($payload.target)
  @{ ok = $true } | ConvertTo-Json -Compress
}
`;

function invokeCredentialManager(payload: Record<string, unknown>): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", CREDENTIAL_MANAGER_SCRIPT], {
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error("VAULT_TIMEOUT"));
      }
    }, VAULT_TIMEOUT_MILLISECONDS);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });

    child.on("error", (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(error);
      }
    });

    child.on("close", (exitCode) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);

      if (exitCode !== 0) {
        reject(new Error(`VAULT_EXIT_${exitCode ?? "UNKNOWN"}`));
        return;
      }

      resolve(stdout.trim());
    });

    // Envia credenciais apenas via stdin para nunca expor segredos em argumentos de processo.

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

export class WindowsCredentialVault implements VaultPort {
  async getSecret(key: string): Promise<Result<string | null>> {
    const target = buildVaultTargetName(key);

    if (!target) {
      return failure(createAppError("VAULT_INVALID_KEY", "Chave do cofre inválida.", "Use apenas letras, números e '.', '_', ':', '-'."));
    }

    try {
      const rawOutput = await invokeCredentialManager({ action: "get", target });
      const parsed = JSON.parse(rawOutput) as { found?: boolean; value?: string | null };

      return ok(parsed.found ? (parsed.value ?? "") : null);
    } catch (error: unknown) {
      console.error("VAULT_GET_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "VAULT_READ_ERROR",
          "Não foi possível ler a credencial no Cofre do Windows.",
          "Verifique o Gerenciador de Credenciais do Windows e tente novamente.",
        ),
      );
    }
  }

  async setSecret(key: string, value: string): Promise<Result<void>> {
    const target = buildVaultTargetName(key);

    if (!target) {
      return failure(createAppError("VAULT_INVALID_KEY", "Chave do cofre inválida.", "Use apenas letras, números e '.', '_', ':', '-'."));
    }

    try {
      await invokeCredentialManager({ action: "set", target, value });

      return ok(undefined);
    } catch (error: unknown) {
      console.error("VAULT_SET_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "VAULT_WRITE_ERROR",
          "Não foi possível gravar a credencial no Cofre do Windows.",
          "Verifique o tamanho da credencial e as permissões do usuário.",
        ),
      );
    }
  }

  async deleteSecret(key: string): Promise<Result<void>> {
    const target = buildVaultTargetName(key);

    if (!target) {
      return failure(createAppError("VAULT_INVALID_KEY", "Chave do cofre inválida.", "Use apenas letras, números e '.', '_', ':', '-'."));
    }

    try {
      await invokeCredentialManager({ action: "delete", target });

      return ok(undefined);
    } catch (error: unknown) {
      console.error("VAULT_DELETE_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "VAULT_DELETE_ERROR",
          "Não foi possível remover a credencial do Cofre do Windows.",
          "Tente remover manualmente pelo Gerenciador de Credenciais do Windows.",
        ),
      );
    }
  }
}
