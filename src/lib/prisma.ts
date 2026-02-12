import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from '../generated/prisma/client';
import 'dotenv/config';

function getDatabaseUrl(): string {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
        // In Next/Fastify runtime, env should already be loaded.
        // Fail fast with a clear message.
        throw new Error("DATABASE_URL is missing (expected e.g. file:./dev.db)");
    }
    return url;
}

const globalForPrisma = globalThis as unknown as {
    prisma?: PrismaClient;
};

export const prisma =
    globalForPrisma.prisma ?? new PrismaClient({
        adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }),
        log: ["error", "warn"],
    });

// Prevent exhausting connections in dev with HMR
if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}
