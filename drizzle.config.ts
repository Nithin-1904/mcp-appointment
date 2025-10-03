import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Provide a default database URL if not set in environment
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:test@localhost:5432/mcp";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: DATABASE_URL,
  },
});
