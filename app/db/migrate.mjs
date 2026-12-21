import { readdir, readFile } from "node:fs/promises";
import { pool } from "./connection.mjs";

const directory = new URL("./migrations/", import.meta.url);
try {
  const files = (await readdir(directory)).filter((name) => /^\d{3}_[a-z_]+\.sql$/.test(name)).sort();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(481029103)");
    await client.query(`CREATE TABLE IF NOT EXISTS public.creatortrail_migrations (
      filename text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const { rows } = await client.query("SELECT filename FROM public.creatortrail_migrations");
    const applied = new Set(rows.map(({ filename }) => filename));

    for (const file of files) {
      if (applied.has(file)) continue;
      await client.query(await readFile(new URL(file, directory), "utf8"));
      await client.query("INSERT INTO public.creatortrail_migrations (filename) VALUES ($1)", [file]);
      console.log(`Applied ${file}`);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} catch (error) {
  console.error("CreatorTrail migration failed:", error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
