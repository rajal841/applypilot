export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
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
