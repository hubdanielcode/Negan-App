import type { Result } from "@/shared/errors";

/* - Porta do Cofre - */

// Mantém credenciais recuperáveis apenas no Credential Manager do Windows, fora do disco e do banco.

export interface VaultPort {
  getSecret(key: string): Promise<Result<string | null>>;

  setSecret(key: string, value: string): Promise<Result<void>>;

  deleteSecret(key: string): Promise<Result<void>>;
}
