// backend/routes/sequences.js
import { sql } from "../db.js";
import crypto from "crypto";
import { sendEmail, renderTokens } from "./Mailer/index.js";
/**
 * Expected table (already provisioned):
 *   sequences(
 *     id uuid primary key default gen_random_uuid(),
 *     name text not null,
 *     description text,
 *     is_active boolean not null default false,
 *     stop_on_reply boolean not null default true,
 *     daily_cap int not null default 100,
 *     quiet_hours jsonb,          -- { start: "HH:MM", end: "HH:MM" }
 *     steps jsonb not null,       -- array of step objects
 *     created_at timestamptz default now(),
 *     updated_at timestamptz default now()
 *   )
 */

function toBool(v, def = false) {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toLowerCase() === "true";
  if (typeof v === "number") return v !== 0;
  return def;
}

function clampInt(n, min, max, def) {
  const x = Number(n);
  if (Number.isFinite(x)) return Math.max(min, Math.min(max, x));
  return def;
}

function normalizeQuietHours(qh) {
  if (typeof qh === "string") {
    try { qh = JSON.parse(qh); } catch { return null; }
  }
  if (!qh || typeof qh !== "object") return null;
  const start = typeof qh.start === "string" ? qh.start : null;
  const end = typeof qh.end === "string" ? qh.end : null;
  if (!start && !end) return null;
  return { start, end };
}

function normalizeSteps(steps) {
  if (typeof steps === "string") {
    try { steps = JSON.parse(steps); } catch { steps = []; }
  }
  const arr = Array.isArray(steps) ? steps : [];
  return arr
    .map((s) => {
      if (!s || typeof s !== "object") return null;
      if (s.type === "WAIT") {
        return {
          id: s.id || (crypto.randomUUID?.() ?? String(Date.now())),
          type: "WAIT",
          days: clampInt(s.days, 1, 365, 3),
        };
      }
      if (s.type === "EMAIL") {
        const format = s.format === "html" ? "html" : "text";
        return {
          id: s.id || (crypto.randomUUID?.() ?? String(Date.now())),
          type: "EMAIL",
          subject: String(s.subject || "").slice(0, 512),
          format,
          bodyText: s.bodyText ?? (format === "text" ? "" : null),
          bodyHtml: s.bodyHtml ?? (format === "html" ? "" : null),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function rowToDto(r) {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    isActive: r.is_active,
    stopOnReply: r.stop_on_reply,
    dailyCap: r.daily_cap,
    quietHours: r.quiet_hours,
    steps: r.steps,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// Force proper JSONB for Postgres (handles quotes/newlines safely)
const toJsonb = (v) =>
  v == null ? sql`CAST(NULL AS jsonb)` : sql`${JSON.stringify(v)}::jsonb`;

export default async function sequencesRoutes(app) {
  // Make auth optional: if you don’t register an auth decorator, routes still work.
  const guard = app?.auth ? { preHandler: [app.auth] } : {};

  // LIST
  app.get("/", guard, async () => {
    const rows = await sql`
      SELECT id, name, description, is_active, stop_on_reply, daily_cap,
             quiet_hours, steps, created_at, updated_at
      FROM sequences
      ORDER BY updated_at DESC, created_at DESC;
    `;
    return { items: rows.map(rowToDto) };
  });

  // GET ONE
  app.get("/:id", guard, async (req, reply) => {
    const { id } = req.params;
    const rows = await sql`
      SELECT id, name, description, is_active, stop_on_reply, daily_cap,
             quiet_hours, steps, created_at, updated_at
      FROM sequences
      WHERE id = ${id}
      LIMIT 1;
    `;
    if (!rows.length) return reply.code(404).send({ error: "Sequence not found" });
    return { sequence: rowToDto(rows[0]) };
  });

  // CREATE
  app.post("/", guard, async (req, reply) => {
    const b = req.body ?? {};
    const name = String(b.name || "New sequence").slice(0, 200);
    const description = b.description ? String(b.description).slice(0, 1000) : null;
    const isActive = toBool(b.isActive, false);
    const stopOnReply = toBool(b.stopOnReply, true);
    const dailyCap = clampInt(b.dailyCap, 1, 10000, 100);
    const quietHours = normalizeQuietHours(b.quietHours);
    const steps = normalizeSteps(b.steps);

    if (!steps.length) return reply.code(400).send({ error: "At least one step is required" });

    const rows = await sql`
      INSERT INTO sequences
        (name, description, is_active, stop_on_reply, daily_cap, quiet_hours, steps)
      VALUES
        (${name}, ${description}, ${isActive}, ${stopOnReply}, ${dailyCap},
         ${toJsonb(quietHours)}, ${toJsonb(steps)})
      RETURNING id, name, description, is_active, stop_on_reply, daily_cap,
                quiet_hours, steps, created_at, updated_at;
    `;
    return reply.code(201).send({ sequence: rowToDto(rows[0]) });
  });

  // UPDATE (partial)
  app.patch("/:id", guard, async (req, reply) => {
    const { id } = req.params;
    const p = req.body ?? {};

    const sets = [];
    if ("name" in p)        sets.push(sql`name = ${String(p.name || "").slice(0, 200)}`);
    if ("description" in p) sets.push(sql`description = ${p.description ? String(p.description).slice(0, 1000) : null}`);
    if ("isActive" in p)    sets.push(sql`is_active = ${toBool(p.isActive)}`);
    if ("stopOnReply" in p) sets.push(sql`stop_on_reply = ${toBool(p.stopOnReply, true)}`);
    if ("dailyCap" in p)    sets.push(sql`daily_cap = ${clampInt(p.dailyCap, 1, 10000, 100)}`);
    if ("quietHours" in p)  sets.push(sql`quiet_hours = ${toJsonb(normalizeQuietHours(p.quietHours))}`);
    if ("steps" in p)       sets.push(sql`steps = ${toJsonb(normalizeSteps(p.steps))}`);

    if (!sets.length) return reply.code(400).send({ error: "No updatable fields provided" });

    const rows = await sql`
      UPDATE sequences
      SET ${sql.join(sets, sql`, `)}, updated_at = now()
      WHERE id = ${id}
      RETURNING id, name, description, is_active, stop_on_reply, daily_cap,
                quiet_hours, steps, created_at, updated_at;
    `;
    if (!rows.length) return reply.code(404).send({ error: "Sequence not found" });
    return { sequence: rowToDto(rows[0]) };
  });

  // DELETE
  app.delete("/:id", guard, async (req, reply) => {
    const { id } = req.params;
    const rows = await sql`DELETE FROM sequences WHERE id = ${id} RETURNING id;`;
    if (!rows.length) return reply.code(404).send({ error: "Sequence not found" });
    return { ok: true };
  });

  // START a sequence for a specific recipient (sends first EMAIL step now)
  app.post("/:id/start", guard, async (req, reply) => {
    const { id } = req.params;
    const { recipientEmail = "", recipientName = "", firm = "" } = req.body ?? {};

    const rows = await sql`
      SELECT id, name, is_active, steps
      FROM sequences
      WHERE id = ${id}
      LIMIT 1;
    `;
    if (!rows.length) return reply.code(404).send({ error: "Sequence not found" });

    const seq = rows[0];
    // if (!seq.is_active) return reply.code(400).send({ error: "Sequence is not active" });

    if (!recipientEmail) return reply.code(400).send({ error: "recipientEmail is required" });

    const ctx = {
      first_name: (recipientName || "").split(" ")[0] || "",
      last_name:  (recipientName || "").split(" ").slice(1).join(" "),
      firm,
      my_name:   process.env.MY_NAME || "Gibson Marshall",
      company:   process.env.MY_COMPANY || "TechBrew",
      one_liner: process.env.MY_ONE_LINER || "",
      last_investment: "",
    };

    const first = (seq.steps || [])[0];
    if (first?.type === "EMAIL") {
      const subject = renderTokens(first.subject, ctx);
      const text = first.format === "text" ? renderTokens(first.bodyText || "", ctx) : undefined;
      const html = first.format === "html" ? renderTokens(first.bodyHtml || "", ctx) : undefined;

      try {
        await sendEmail({ to: recipientEmail, subject, text, html });
      } catch (err) {
        app.log.error({ err }, "sequence.start.send_failed");
        return reply.code(502).send({ error: "Failed to send email via provider" });
      }
    }

    app.log.info({ seqId: id, to: recipientEmail, name: recipientName, firm }, "sequence.start");
    return reply.code(202).send({ ok: true, started: true });
  });
}
