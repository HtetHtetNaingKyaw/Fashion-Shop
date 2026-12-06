import "temporal-polyfill/full/global";
import "dotenv/config";

import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

import type { Contract } from "../src/prisma/contract";
import contractJson from "../src/prisma/contract.json" with {
  type: "json",
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient;
};

// Prisma 7 — Pooled connection
const pooledUrl = process.env.DATABASE_URL!;

// Prisma 8 — Unpooled connection
const unpooledUrl = process.env.DATABASE_URL_UNPOOLED!;

if (!pooledUrl || !unpooledUrl) {
  throw new Error("Missing database connection environment variables");
}

const adapter = new PrismaNeon({
  connectionString: pooledUrl,
});

const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  url: unpooledUrl,
  contract,
});

export default prisma;