import type { Pool } from "pg";

// Run once after startup, outside the public health route. Never log query results or exceptions.
export async function checkContinuity(pool: Pool) {
  try {
    const client = await pool.connect();
    let discard = false;
    try {
      await client.query("BEGIN READ ONLY");
      await client.query("SET LOCAL statement_timeout = '2000ms'");
      const { rows } = await client.query(`
        SELECT
          EXISTS (SELECT 1 FROM users) AS accounts,
          EXISTS (SELECT 1 FROM twitch_accounts) AS twitch,
          EXISTS (SELECT 1 FROM api_keys WHERE label = 'BOB LOST STUDIO') AS studio,
          EXISTS (SELECT 1 FROM clips) AS history,
          EXISTS (
            SELECT 1 FROM twitch_accounts t JOIN users u ON u.id=t.user_id
            WHERE EXISTS (SELECT 1 FROM api_keys k WHERE k.user_id=u.id AND k.label='BOB LOST STUDIO')
              AND EXISTS (SELECT 1 FROM clips c WHERE c.user_id=u.id)
          ) AS linked,
          NOT EXISTS (SELECT FROM twitch_accounts t LEFT JOIN users u ON u.id=t.user_id WHERE u.id IS NULL)
          AND NOT EXISTS (SELECT FROM api_keys k LEFT JOIN users u ON u.id=k.user_id WHERE u.id IS NULL)
          AND NOT EXISTS (SELECT FROM clips c LEFT JOIN users u ON u.id=c.user_id WHERE u.id IS NULL)
          AS owners_ok
      `);
      const row = rows[0];
      const flags = ["accounts","twitch","studio","history","linked","owners_ok"];
      if (!flags.every(key => typeof row?.[key] === "boolean")) throw new Error("incomplete_check");
      console.info("[CLIPS CONTINUITY] " + flags.map(key => key + "=" + row[key]).join(" "));
    } finally {
      try { await client.query("ROLLBACK"); } catch { discard = true; }
      client.release(discard);
    }
  } catch {
    console.warn("[CLIPS CONTINUITY] unavailable");
  }
}
