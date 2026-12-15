// An error we throw on purpose, carrying the HTTP status the client should see.
export class AppError extends Error {
  constructor(message, statusCode = 400, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(message, 400, details);
  }
  static unauthorized(message = "Authentication required") {
    return new AppError(message, 401);
  }
  static forbidden(message = "You do not have permission to do this") {
    return new AppError(message, 403);
  }
  static notFound(message = "Resource not found") {
    return new AppError(message, 404);
  }
  static conflict(message, details) {
    return new AppError(message, 409, details);
  }
}
