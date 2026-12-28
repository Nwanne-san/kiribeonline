import "server-only";
import { Pool } from "pg";

// A tiny, module-level pool (1 connection) so the cron ping can ask "is anything
// due?" with a single indexed query instead of booting all of Payload (config,
// schema, hooks) just to find out the answer is "no" ~99% of the time.
let pool: Pool | null = null;

function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  pool ??= new Pool({ connectionString, max: 1, idleTimeoutMillis: 5_000 });
  return pool;
}

/**
 * `true`  → at least one scheduled article is due, run the full publisher.
 * `false` → nothing due, safe to skip Payload entirely.
 * Fails OPEN (`true`) on any error so a pre-check problem can never block
 * publishing — worst case we pay for the full run, as before.
 */
export async function hasDueScheduledArticles(): Promise<boolean> {
  const p = getPool();
  if (!p) return true;
  try {
    const res = await p.query(
      `SELECT 1 FROM "articles" WHERE "status" = 'scheduled' AND "published_at" <= now() LIMIT 1`
    );
    return res.rowCount ? res.rowCount > 0 : false;
  } catch (err) {
    console.warn("[cron] due-check failed, falling back to full run", err);
    return true;
  }
}
