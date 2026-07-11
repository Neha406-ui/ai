import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

// Prisma v7: PrismaClient requires explicit adapter or accelerateUrl.
// We use the pg adapter with a direct connection to the local Prisma Postgres dev proxy.
const PLAIN_PG_URL = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function createPrismaClient() {
    const pool = new Pool({ connectionString: PLAIN_PG_URL })
    const adapter = new PrismaPg(pool)
    return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma || createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export default prisma
