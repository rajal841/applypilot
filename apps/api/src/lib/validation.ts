import type { z } from "zod";
import { AppError } from "./app-error.js";

// Validate `data` against `schema`. Returns typed data, or throws a 422.
export function parse<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw AppError.validation(result.error);
  }
  return result.data;
}
