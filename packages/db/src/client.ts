import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export function createDbClient(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to create the Rebolt database client.");
  }

  const sql = postgres(databaseUrl, {
    prepare: false
  });

  return drizzle(sql, { schema });
}

export type ReboltDb = ReturnType<typeof createDbClient>;
