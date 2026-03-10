import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema";

export const DATABASE_FILE_PATH = path.join(process.cwd(), "drizzle", "local.db");

fs.mkdirSync(path.dirname(DATABASE_FILE_PATH), { recursive: true });

export const sqlite = new Database(DATABASE_FILE_PATH);
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });