import { z } from "zod";
import { validateRelativePath } from "../domain/path-policy";

export const pathGrantSchema = z
  .string()
  .trim()
  .min(1, "Informe o caminho relativo do arquivo.")
  .refine((value) => validateRelativePath(value).valid, {
    message: "Caminho inválido ou fora da pasta do projeto.",
  });

export const pathGrantsListSchema = z.array(pathGrantSchema).max(100);
