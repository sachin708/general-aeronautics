import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

const publicFields = { id: true, name: true, email: true, role: true, createdAt: true };

export function listUsers() {
  return prisma.user.findMany({ select: publicFields, orderBy: { createdAt: "asc" } });
}

export async function updateRole(id, role, actingUser) {
  // An admin can't change their own role, so the system can never end up with no admin.
  if (id === actingUser.id) throw AppError.badRequest("You cannot change your own role");

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw AppError.notFound("User not found");

  return prisma.user.update({ where: { id }, data: { role }, select: publicFields });
}
