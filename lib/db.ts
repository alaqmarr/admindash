import { PrismaClient } from "@/app/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
// We no longer need to import `neon` or `Pool`
import "dotenv/config"; // Import dotenv to ensure env vars are loaded

// --- 1. Explicitly check for the environment variable ---
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "FATAL ERROR: DATABASE_URL environment variable is not set. Please check your .env.local file."
  );
}

// You can add this log to check your server terminal (where `npm run dev` is)
console.log("Database URL found, connecting...");

// Define a global variable to cache the Prisma client instance in development.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// --- 2. Use the checked variable ---
// Pass the config object directly to the adapter,
// as hinted at by the 'PoolConfig' type error.
const adapter = new PrismaNeon({
  connectionString: databaseUrl,
});

// Instantiate the Prisma Client.
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

// Cache the instance in development.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

