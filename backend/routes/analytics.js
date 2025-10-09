// backend/routes/analytics.js
import { sql } from "../db.js";

const CACHE_TTL_MS = 15_000;
const cache = new Map(); // key -> { at, payload }

function pct(n, d) { return d > 0 ? Math.round((n / d) * 100) : 0; }
function deltaPct(curr, prev) {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
}

// Compute last 7 FULL days window in the provided TZ (exclusive end at local midnight)
// Rolling last 7 days to now (UTC). TZ not needed for counts.
function computeWindow(/* tz not used for counts */) {
  const end = new Date();                 // now (UTC instant)
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 7);
  const prevEnd = new Date(start);
  const prevStart = new Date(prevEnd);
  prevStart.setUTCDate(prevStart.getUTCDate() - 7);
  return { startISO: start.toISOString(), endISO: end.toISOString(), prevStartISO: prevStart.toISOString(), prevEndISO: prevEnd.toISOString() };
}



async function queryCounts(startISO, endISO) {
  const rows = await sql/*sql*/`
    WITH sent AS (
      SELECT COUNT(*)::int AS c
      FROM outbound_email
      WHERE created_at >= ${startISO}::timestamptz
        AND created_at <  ${endISO}::timestamptz
    ),
    delivered AS (
      SELECT COUNT(*)::int AS c
      FROM email_event
      WHERE event_type = 'delivered'
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    ),
    unique_opens AS (
      SELECT COUNT(DISTINCT message_id)::int AS c
      FROM email_event
      WHERE event_type = 'opened'
        AND message_id IS NOT NULL
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    ),
    unique_clicks AS (
      SELECT COUNT(DISTINCT message_id)::int AS c
      FROM email_event
      WHERE event_type = 'clicked'
        AND message_id IS NOT NULL
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    ),
    bounces AS (
      SELECT COUNT(*)::int AS c
      FROM email_event
      WHERE event_type IN ('bounced','failed')
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    ),
    complaints AS (
      SELECT COUNT(*)::int AS c
      FROM email_event
      WHERE event_type = 'complained'
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    ),
    positive_replies AS (
      SELECT COUNT(DISTINCT message_id)::int AS c
      FROM email_event
      WHERE event_type = 'replied'
        AND (payload->>'sentiment') = 'positive'
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
    )
    SELECT
      (SELECT c FROM sent)               AS sent,
      (SELECT c FROM delivered)          AS delivered,
      (SELECT c FROM unique_opens)       AS unique_opens,
      (SELECT c FROM unique_clicks)      AS unique_clicks,
      (SELECT c FROM bounces)            AS bounces,
      (SELECT c FROM complaints)         AS complaints,
      (SELECT c FROM positive_replies)   AS positive_replies
  `;
  return rows?.[0] ?? {
    sent: 0, delivered: 0, unique_opens: 0, unique_clicks: 0,
    bounces: 0, complaints: 0, positive_replies: 0,
  };
}


async function queryTrends(startISO, endISO, tz) {
  const rows = await sql/*sql*/`
    WITH days AS (
      SELECT generate_series(
        (${startISO}::timestamptz AT TIME ZONE ${tz})::date,
        ((${endISO}::timestamptz - interval '1 day') AT TIME ZONE ${tz})::date,
        interval '1 day'
      )::date AS d
    ),
    opens AS (
      SELECT (occurred_at AT TIME ZONE ${tz})::date AS d,
             COUNT(DISTINCT message_id)::int AS c
      FROM email_event
      WHERE event_type = 'opened'
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
      GROUP BY 1
    ),
    replies AS (
      SELECT (occurred_at AT TIME ZONE ${tz})::date AS d,
             COUNT(DISTINCT message_id)::int AS c
      FROM email_event
      WHERE event_type = 'replied'
        AND (payload->>'sentiment') = 'positive'
        AND occurred_at >= ${startISO}::timestamptz
        AND occurred_at <  ${endISO}::timestamptz
      GROUP BY 1
    )
    SELECT
      ARRAY_AGG(COALESCE(o.c,0) ORDER BY days.d)                       AS opens_daily,
      ARRAY_AGG(COALESCE(r.c,0) ORDER BY days.d)                       AS replies_daily,
      ARRAY_AGG(to_char(days.d, 'YYYY-MM-DD') ORDER BY days.d)         AS labels
    FROM days
    LEFT JOIN opens   o ON o.d = days.d
    LEFT JOIN replies r ON r.d = days.d
  `;
  const row = rows?.[0] || {};
  return {
    opensDaily:   row.opens_daily   ?? [],
    repliesDaily: row.replies_daily ?? [],
    labels:       row.labels        ?? []
  };
}


export default async function analyticsRoutes(app) {
  const guard = { preHandler: [app.auth] };

  app.get("/overview", guard, async (req, reply) => {
    const tz = String(req.query.tz || "UTC");
    const range = String(req.query.range || "7d");
    if (range !== "7d") return reply.code(400).send({ error: "Only range=7d is supported." });

    const { startISO, endISO, prevStartISO, prevEndISO } = computeWindow();
    const startLocal = new Date(startISO);
    const endLocal = new Date(endISO);
    const prevStart = new Date(prevStartISO);
    const prevEnd = new Date(prevEndISO);

    const cacheKey = JSON.stringify({ startISO, endISO, tz });
    const cached = cache.get(cacheKey);
    if (cached && (Date.now() - cached.at) < CACHE_TTL_MS) {
      return cached.payload;
    }

    try {
      // Current period
      const curr = await queryCounts(startISO, endISO);
      const trends = await queryTrends(startISO, endISO, tz);

      // Previous period (for deltas)
      const prev = await queryCounts(prevStartISO, prevEndISO);

      const topStats = {
        sent:       { value: curr.sent,                  deltaPct: deltaPct(curr.sent, prev.sent) },
        openRate:   { value: pct(curr.unique_opens, curr.delivered),  deltaPct: deltaPct(pct(curr.unique_opens, curr.delivered), pct(prev.unique_opens, prev.delivered)) },
        replyRate:  { value: pct(curr.positive_replies, curr.delivered), deltaPct: deltaPct(pct(curr.positive_replies, curr.delivered), pct(prev.positive_replies, prev.delivered)) },
        // Meetings not implemented server-side; keep as 0 so the UI shows zero (not fake)
        meetings:   { value: 0, deltaPct: 0 }
      };

      const deliverability = {
        bouncePct:    pct(curr.bounces, curr.sent),
        complaintPct: pct(curr.complaints, curr.delivered),
        openPct:      pct(curr.unique_opens, curr.delivered),
        clickPct:     pct(curr.unique_clicks, curr.delivered)
      };

      const payload = {
        range: { start: startISO, end: endISO, timezone: tz },
        topStats,
        trends,
        funnel: [
          { stage: "Sent",      value: curr.sent },
          { stage: "Delivered", value: curr.delivered },
          { stage: "Opened",    value: curr.unique_opens },
          { stage: "Replied",   value: curr.positive_replies },
          { stage: "Meetings",  value: 0 }
        ],
        deliverability,
        tasksToday: []
      };

      cache.set(cacheKey, { at: Date.now(), payload });
      return payload;

    } catch (e) {
      // Common cause: missing tables -> show a clear 500
      req.log?.error?.(e);
      return reply.code(500).send({
        error: "Failed to load analytics from database. Ensure tables 'outbound_email' and 'email_event' exist and contain data."
      });
    }
  });
}
