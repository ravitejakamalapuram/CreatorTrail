import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ??
    "postgresql://creatortrail:creatortrail_local@127.0.0.1:54329/creatortrail",
  connectionTimeoutMillis: 2000,
  query_timeout: 3000,
  max: 4,
});
pool.on("error", () => console.error("Idle database connection closed unexpectedly."));

export async function isReady(db) {
  const { rows } = await db.query(
    "SELECT to_regclass('public.creatortrail_workspaces') IS NOT NULL AS ready",
  );
  return rows[0].ready === true;
}
