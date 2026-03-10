/**
 * Playwright globalSetup: resets the SQLite database to a clean seed state
 * before every test suite run. This prevents cross-run state pollution.
 */
import { execSync } from "child_process";
import path from "path";

export default async function globalSetup() {
  const appDir = path.resolve(__dirname, "..");
  execSync("npx tsx scripts/reset-db.ts", {
    cwd: appDir,
    stdio: "inherit",
  });
}
