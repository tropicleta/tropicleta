const { Client } = require("pg");

async function main() {
  if (process.env.CONTEXT !== "production" || process.env.SITE_ID !== "99e740bc-a8f7-4e74-ac02-5e54f73a8262") return;
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw new Error("database-url-unavailable");
  const client = new Client({ connectionString, connectionTimeoutMillis: 15_000, statement_timeout: 15_000 });
  await client.connect();
  try {
    const { rows: [access] } = await client.query(`
      select has_column_privilege('public.orders','acquisition','SELECT') as orders_read,
        has_column_privilege('public.orders','acquisition','INSERT') as orders_write,
        has_column_privilege('public.visit_daily','whatsapp_clicks','SELECT') as visits_read,
        has_column_privilege('public.visit_daily','whatsapp_clicks','INSERT') as visits_write,
        has_column_privilege('public.visit_daily','whatsapp_clicks','UPDATE') as visits_update
    `);
    if (!Object.values(access).every(Boolean)) throw new Error("commercial-columns-permission");
    console.log("Commercial attribution migration and runtime permissions verified.");
  } finally {
    await client.end();
  }
}

main().catch(error => {
  const known = ["database-url-unavailable", "commercial-columns-permission"];
  console.error("Commercial attribution schema check failed:", error.code || (known.includes(error.message) ? error.message : "database-error"));
  process.exitCode = 1;
});
