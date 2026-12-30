
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "./env.js";
import { PrismaClient } from "../../prisma/client/client.js"


const connectionString = env.databaseUrl;

if (!connectionString) {
  throw new Error("Database URL is missing");
}

const RETRY_MS = 5_000;
const MAX_RETRY_MS = 30_000;
const MAX_WAIT_MS = 30_000;

const globalForPrisma = globalThis as typeof globalThis & {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 30_000,
    }),
    log: env.nodeEnv === "development"
      ? ["warn", "error"]
      : ["error"],
  });

if (env.nodeEnv !== "production") {
  globalForPrisma.prisma = prisma;
}

// Database connection with retry
async function connectPostgres(): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  let delay = RETRY_MS;

  while (true) {
    try {
      await prisma.$connect();
      await prisma.$queryRaw`SELECT 1`;

      console.log("[database] Neon PostgreSQL connected");
      return;
    } catch (error) {
      await prisma.$disconnect().catch(() => undefined);

      const remaining = deadline - Date.now();

      if (remaining <= 0) {
        console.error("[database] Connection failed after retries:", error);
        throw error;
      }

      const wait = Math.min(delay, remaining);

      console.error(
        `[database] Not reachable. Retrying in ${Math.round(wait / 1000)}s`
      );

      await new Promise((resolve) => setTimeout(resolve, wait));

      delay = Math.min(delay * 2, MAX_RETRY_MS);
    }
  }
}

// Prevent multiple simultaneous connection attempts
let firstConnect: Promise<void> | null = null;

export function connectDatabase(): Promise<void> {
  firstConnect ??= connectPostgres().catch((error) => {
    firstConnect = null;
    throw error;
  });

  return firstConnect;
}

// Database health check
export async function checkDatabase(): Promise<
  "connected" | "disconnected"
> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return "connected";
  } catch {
    return "disconnected";
  }
}

// Graceful database shutdown
export async function closeDatabase(): Promise<void> {
  await prisma.$disconnect();
  console.log("[database] Connection closed");
}
