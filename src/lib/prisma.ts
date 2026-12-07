import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "../env.js";
const adapter = new PrismaNeon({ connectionString: env.DATABASE_URL_POOLED });
export const prisma = new PrismaClient({ adapter });
