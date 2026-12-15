import { Prisma } from "../generated/prisma/client.ts";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

export function notFound(req, res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// Every error ends up here and leaves in the same JSON shape.
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let details = err.details;

  // Known database errors -> friendly responses
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 409;
      message = `A record with this ${err.meta?.target ?? "value"} already exists`;
    } else if (err.code === "P2025") {
      statusCode = 404;
      message = "Record not found";
    } else if (err.code === "P2003") {
      statusCode = 409;
      message = "This record is referenced by other data and cannot be removed";
    }
  }

  // Malformed JSON body
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body is not valid JSON";
  }

  if (statusCode >= 500) {
    console.error(err);
    message = "Something went wrong on our side";
    details = undefined;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { errors: details }),
    ...(env.nodeEnv === "development" && statusCode >= 500 && { stack: err.stack }),
  });
}
