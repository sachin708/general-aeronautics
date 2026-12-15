import { z } from "zod";

export const updateRoleSchema = z.object({
  role: z.enum(["ADMIN", "EMPLOYEE"], { message: "Role must be ADMIN or EMPLOYEE" }),
});
