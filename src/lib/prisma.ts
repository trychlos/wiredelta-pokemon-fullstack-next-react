import 'server-only';

import 'dotenv/config';

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from '../generated/prisma/client';

function getDatabaseUrl(): string {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
        // In Next/Fastify runtime, env should already be loaded.
        // Fail fast with a clear message.
        throw new Error("DATABASE_URL is missing (expected e.g. file:./dev.db)");
    }
    return url;
}

declare global {
    // Allow global `var` declarations
    // eslint-disable-next-line no-var
    var prisma: PrismaClient | undefined;
}

export const prisma = globalThis.prisma ?? ( globalThis.prisma = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: getDatabaseUrl() }),
    log: [ 'error', 'warn' ],
}));
