import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { env } from "./env.js";

const adapter = new PrismaPg({ connectionString: env.databaseUrl });

// One shared client for the whole app.
export const prisma = new PrismaClient({ adapter });
