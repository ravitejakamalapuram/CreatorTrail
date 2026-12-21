import { pool, isReady } from "../../../db/connection.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (await isReady(pool)) return Response.json({ status: "ready" });
  } catch {
    // Keep host, credentials and driver errors out of the response.
  }
  return Response.json({ status: "not_ready" }, { status: 503 });
}
