import { z } from "zod";
import { pathGrantSchema } from "./path-grant-schema";

export const pathGrantsListSchema = z.array(pathGrantSchema).max(100);
