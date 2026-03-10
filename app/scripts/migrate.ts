import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import { db, sqlite } from "../src/db/client";

try {
  migrate(db, {
    migrationsFolder: "./drizzle/migrations",
  });

  console.log("Applied database migrations.");
} finally {
  sqlite.close();
}