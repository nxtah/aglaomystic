import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const g = globalThis as unknown as { __pool?: Pool };

function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diset. Lihat .env.example.");
  return (g.__pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));
}

export const db = drizzle({ client: pool(), schema });
