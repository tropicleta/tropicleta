import { sql } from "drizzle-orm";
import { db } from "@/db";
import { requireAdmin } from "@/lib/auth";

export default async function VisitsPage() {
  await requireAdmin();
  const [totals, sources, pages, days] = await Promise.all([
    db.execute<{ visits: string; views: string }>(sql`select coalesce(sum(visits),0) as visits, coalesce(sum(views),0) as views from visit_daily where day >= (current_timestamp at time zone 'America/Santiago')::date - 29`),
    db.execute<{ source: string; campaign: string; visits: string }>(sql`select source, campaign, sum(visits) as visits from visit_daily where day >= (current_timestamp at time zone 'America/Santiago')::date - 29 group by source, campaign having sum(visits) > 0 order by sum(visits) desc limit 50`),
    db.execute<{ path: string; views: string }>(sql`select path, sum(views) as views from visit_daily where day >= (current_timestamp at time zone 'America/Santiago')::date - 29 group by path order by sum(views) desc limit 30`),
    db.execute<{ day: string; visits: string; views: string }>(sql`select day::text, sum(visits) as visits, sum(views) as views from visit_daily where day >= (current_timestamp at time zone 'America/Santiago')::date - 29 group by day order by day desc`),
  ]);
  const [acquisition, discovery, landings] = await Promise.all([
    db.execute<{ source: string; requests: number; confirmed: number; sales: number; whatsapp: number }>(sql`
      with events as (
        select coalesce(quote_snapshot->'acquisition'->>'source', 'Sin atribución') as source,
          1 as requests, case when status in ('confirmada','en_taller','lista','entregada') then 1 else 0 end as confirmed,
          0 as sales, 0 as whatsapp
        from bookings where created_at >= now() - interval '30 days'
        union all
        select coalesce(acquisition->>'source', 'Sin atribución'), 0, 0, 1, 0
        from orders where paid_at >= now() - interval '30 days'
        union all
        select source, 0, 0, 0, whatsapp_clicks
        from visit_daily where day >= (current_timestamp at time zone 'America/Santiago')::date - 29 and whatsapp_clicks > 0
      )
      select source, sum(requests)::int as requests, sum(confirmed)::int as confirmed,
        sum(sales)::int as sales, sum(whatsapp)::int as whatsapp
      from events group by source order by sum(requests + sales + whatsapp) desc, source limit 50`),
    db.execute<{ channel: string; requests: number }>(sql`
      select quote_snapshot->>'discovery' as channel, count(*)::int as requests from bookings
      where created_at >= now() - interval '30 days' and quote_snapshot->>'discovery' is not null
      group by 1 order by 2 desc, 1`),
    db.execute<{ path: string; visits: number }>(sql`
      select path, sum(visits)::int as visits from visit_daily
      where day >= (current_timestamp at time zone 'America/Santiago')::date - 29 and visits > 0
      group by path order by sum(visits) desc, path limit 30`),
  ]);
  return <>
    <div className="tp-admin-title"><h1 className="tp-display">Visitas</h1></div>
    <p>Últimos 30 días · horario de Chile. Actualiza la página para consultar los datos nuevos.</p>
    <div className="tp-stats"><div className="tp-stat"><strong>{Number(totals.rows[0].visits).toLocaleString("es-CL")}</strong><span>Visitas estimadas</span></div><div className="tp-stat"><strong>{Number(totals.rows[0].views).toLocaleString("es-CL")}</strong><span>Entradas registradas</span></div></div>
    <p className="tp-hint">Desde esta actualización se registra solo la entrada de cada visita, como máximo una cada 30 minutos por navegador. Las cifras históricas pueden incluir navegación interna. No representa personas únicas. No se guardan nombres, correos ni IP en las estadísticas. Bloqueadores, Do Not Track y fallos de conexión pueden reducir el conteo.</p>
    <section className="tp-panel" style={{ marginBlock: 24 }}>
      <h2>Resultados por origen</h2>
      <p className="tp-hint">La cotización y la solicitud de hora se envían juntas. Las horas confirmadas incluyen las avanzadas a taller, listas o entregadas. Cada venta corresponde a una orden con pago registrado. Un clic en WhatsApp indica apertura del enlace.</p>
      <div className="tp-table-wrap"><table className="tp-table">
        <thead><tr><th scope="col">Origen</th><th scope="col">Solicitudes</th><th scope="col">Horas confirmadas</th><th scope="col">Ventas pagadas</th><th scope="col">Clics en WhatsApp</th></tr></thead>
        <tbody>{acquisition.rows.map(row => <tr key={row.source}><th scope="row">{row.source}</th><td>{row.requests}</td><td>{row.confirmed}</td><td>{row.sales}</td><td>{row.whatsapp}</td></tr>)}
        {!acquisition.rows.length && <tr><td colSpan={5}>Aún no hay actividad registrada.</td></tr>}</tbody>
      </table></div>
    </section>
    <section className="tp-panel" style={{ marginBlock: 24 }}>
      <h2>Cómo nos conocieron</h2>
      <ul>{discovery.rows.map(row => <li key={row.channel}>{row.channel} · {row.requests}</li>)}</ul>
      {!discovery.rows.length && <p>Aún no hay respuestas.</p>}
    </section>
    <section className="tp-panel" style={{ marginBlock: 24 }}>
      <h2>Páginas de entrada</h2>
      <ul>{landings.rows.map(row => <li key={row.path}>{row.path} · {row.visits}</li>)}</ul>
      {!landings.rows.length && <p>Aún no hay sesiones registradas.</p>}
    </section>
    <section className="tp-panel" style={{ marginBlock: 24 }}><h2>Desde dónde llegan</h2><div className="tp-table-wrap"><table className="tp-table"><thead><tr><th>Origen</th><th>Campaña</th><th>Visitas</th></tr></thead><tbody>{sources.rows.map(row => <tr key={`${row.source}:${row.campaign}`}><td>{row.source}</td><td>{row.campaign || "—"}</td><td>{row.visits}</td></tr>)}{!sources.rows.length && <tr><td colSpan={3}>Aún no hay visitas registradas.</td></tr>}</tbody></table></div><p className="tp-hint">Directo / desconocido incluye enlaces que no informan su origen. Para identificar tus publicaciones usa, por ejemplo: https://tropicleta.com/?utm_source=instagram&amp;utm_campaign=perfil</p></section>
    <section className="tp-panel" style={{ marginBlock: 24 }}><h2>Páginas de entrada registradas</h2><div className="tp-table-wrap"><table className="tp-table"><thead><tr><th>Página</th><th>Vistas</th></tr></thead><tbody>{pages.rows.map(row => <tr key={row.path}><td>{row.path}</td><td>{row.views}</td></tr>)}{!pages.rows.length && <tr><td colSpan={2}>Aún no hay páginas registradas.</td></tr>}</tbody></table></div></section>
    <section className="tp-panel"><h2>Por día</h2><div className="tp-table-wrap"><table className="tp-table"><thead><tr><th>Fecha</th><th>Visitas</th><th>Páginas vistas</th></tr></thead><tbody>{days.rows.map(row => <tr key={row.day}><td>{row.day}</td><td>{row.visits}</td><td>{row.views}</td></tr>)}{!days.rows.length && <tr><td colSpan={3}>El registro comenzará al activar esta versión.</td></tr>}</tbody></table></div></section>
  </>;
}
