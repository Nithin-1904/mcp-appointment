import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema/schema";
import "dotenv/config";

/**
 * Cache the database connection in development. This avoids creating a new connection on every HMR
 * update.
 */

// Provide a default database URL if not set in environment
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:test@localhost:5432/mcp";

export const conn = postgres(DATABASE_URL);

export const db = drizzle(conn, { schema, logger: false });
