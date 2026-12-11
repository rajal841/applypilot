import { z } from "zod";

export type FieldErrors = Record<string, string[] | undefined>;

export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly errors?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }

  static validation(error: z.ZodError) {
    return new AppError(
      422,
      "validation_failed",
      "Some fields are invalid",
      z.flattenError(error).fieldErrors,
    );
  }

  // Shortcuts for the common cases
  static badRequest(message = "Bad request") {
    return new AppError(400, "bad_request", message);
  }
  static unauthorized(message = "Authentication required") {
    return new AppError(401, "unauthorized", message);
  }
  static forbidden(message = "You don't have access to this") {
    return new AppError(403, "forbidden", message);
  }
  static notFound(what = "Resource") {
    return new AppError(404, "not_found", `${what} not found`);
  }
  static conflict(message: string) {
    return new AppError(409, "conflict", message);
  }
}
