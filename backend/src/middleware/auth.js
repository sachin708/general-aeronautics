import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Reads "Authorization: Bearer <token>", and puts the user on req.user.
export async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw AppError.unauthorized();
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw AppError.unauthorized("Invalid or expired token");
  }

  // Look the user up each time so deleted users / role changes take effect immediately.
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) throw AppError.unauthorized("User no longer exists");

  req.user = user;
  next();
}

// Usage: router.post("/", authenticate, authorize("ADMIN"), handler)
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw AppError.forbidden(`Only ${allowedRoles.join(" or ")} can do this`);
    }
    next();
  };
}
