import { isReady, pool } from "./connection.mjs";

try {
  if (!(await isReady(pool))) throw new Error("Database not migrated");
  console.log("CreatorTrail worker database ready. No job handlers in this milestone.");
} catch {
  console.error("CreatorTrail worker not ready. Check the database and run migrations.");
  process.exitCode = 1;
} finally {
  await pool.end();
}
