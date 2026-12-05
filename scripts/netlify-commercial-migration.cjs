const { Client } = require("pg");
const { drizzle } = require("drizzle-orm/node-postgres");
const { migrate } = require("drizzle-orm/node-postgres/migrator");

const productionSite = "99e740bc-a8f7-4e74-ac02-5e54f73a8262";
const priorMigration = 1794826800000;
const commercialMigration = 1796400000000;

async function main() {
  if (process.env.CONTEXT !== "production" || process.env.SITE_ID !== productionSite) return;
  const configured = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!configured) throw new Error("database-url-unavailable");
  const url = new URL(configured);
  if (url.hostname.endsWith(".neon.tech")) url.hostname = url.hostname.replace(/-pooler\./, ".");
  const client = new Client({
    connectionString: url.href,
    connectionTimeoutMillis: 15_000,
    lock_timeout: 5_000,
    statement_timeout: 30_000,
  });
  await client.connect();
  try {
    await client.query("select pg_advisory_lock(741693025)");
    const { rows: [head] } = await client.query("select max(created_at)::text as latest from drizzle.__drizzle_migrations");
    const { rows: columns } = await client.query(`
      select table_name, column_name from information_schema.columns where table_schema='public' and
      ((table_name='orders' and column_name in ('paid_at','acquisition')) or
      (table_name='visit_daily' and column_name in ('visits','whatsapp_clicks')))
    `);
    const seen = new Set(columns.map(row => row.column_name));
    const latest = Number(head.latest);
    if (latest >= commercialMigration && seen.size === 4) {
      console.log("Commercial attribution schema verified.");
      return;
    }
    if (latest !== priorMigration || !seen.has("paid_at") || !seen.has("visits") || seen.size !== 2) {
      throw new Error("unexpected-migration-history");
    }
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    console.log("Commercial attribution migration applied.");
  } finally {
    await client.end();
  }
}

main().catch(error => {
  const known = ["database-url-unavailable", "unexpected-migration-history"];
  console.error("Commercial attribution migration failed:", error.code || (known.includes(error.message) ? error.message : "database-error"));
  process.exitCode = 1;
});
