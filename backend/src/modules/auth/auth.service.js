import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

const SALT_ROUNDS = 10;

// Every token is generated per user: it carries who they are (id, email, role),
// is signed with the server secret, expires, and has its own unique id (jti).
function createToken(user) {
  return jwt.sign({ userId: user.id, email: user.email, role: user.role }, env.jwtSecret, {
    subject: String(user.id),
    jwtid: crypto.randomUUID(),
    expiresIn: env.jwtExpiresIn,
  });
}

// Never send the password hash back to the client.
function toPublicUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

// Public sign-up always creates an EMPLOYEE. Admins are created through the seed script,
// otherwise anybody could make themselves an admin.
export async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw AppError.conflict("An account with this email already exists");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: "EMPLOYEE" },
  });

  return { user: toPublicUser(user), token: createToken(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Not in the database: the person has to create an account first.
  if (!user) {
    throw new AppError("No account found with this email. Please create an account.", 404, [
      { field: "email", message: "ACCOUNT_NOT_FOUND" },
    ]);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) throw AppError.unauthorized("Incorrect password");

  return { user: toPublicUser(user), token: createToken(user) };
}
