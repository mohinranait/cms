import "server-only";
import { io } from "next/cache";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import { env } from "@/lib/env";
import type { Contract } from "./contract.d.ts";
import contractJson from "./contract.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

function createDb() {
  // pg treats sslmode=require as verify-full today and warns about it on every
  // connection; spelling it out keeps the same behavior without the warning.
  const url = env.DATABASE_URL.replace(/([?&]sslmode=)require\b/, "$1verify-full");
  return postgres({ contract, url });
}

// One pool per process. In dev, Next.js re-evaluates modules on every edit,
// so the client is cached on globalThis to avoid opening a new pool each time.
// The cache is keyed by the contract, so `pnpm db:emit` gives a fresh client.
const contractKey = JSON.stringify(contractJson).length + ":" + contract.storage.storageHash;
const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof createDb>;
  dbContractKey?: string;
};

/**
 * The database client. Use directly in Server Actions and Route Handlers.
 * In code that runs while rendering, use {@link getDb} instead.
 */
export const db =
  globalForDb.db && globalForDb.dbContractKey === contractKey ? globalForDb.db : createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
  globalForDb.dbContractKey = contractKey;
}

/**
 * The database client for code that runs while rendering (Server Components
 * and the queries they call). The Prisma runtime calls crypto.randomUUID()
 * per query, which Cache Components refuses during prerendering; `io()`
 * defers the query to request time. Outside prerendering it resolves at once.
 */
export async function getDb() {
  await io();
  return db;
}
