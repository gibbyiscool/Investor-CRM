// backend/routes/investors.js
import { sql } from "../db.js";

// normalize tags input
function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string") return val.split(",").map(s => s.trim()).filter(Boolean);
  return [];
}

export default async function investorRoutes(app) {
  // ----- LIST / SEARCH -----
  app.get("/", { preHandler: [app.auth] }, async (req) => {
    const { stage, firmId, q, limit = 50, offset = 0 } = req.query ?? {};
    const lim = Math.max(1, Math.min(Number(limit) || 50, 200));
    const off = Math.max(0, Number(offset) || 0);

    const where = [];
    const params = [];
    let p = 1;

    if (stage)        { where.push(`i.stage = $${p++}`); params.push(stage); }
    if (firmId)       { where.push(`i.firm_id = $${p++}`); params.push(firmId); }
    if (q) {
      where.push(`(
        (i.first_name || ' ' || i.last_name) ILIKE $${p}
        OR i.email ILIKE $${p}
        OR f.name ILIKE $${p}
      )`);
      params.push(`%${q}%`); p++;
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    // items
    const items = await sql.query(
      `
      SELECT
        i.id, i.first_name, i.last_name, i.title, i.email, i.phone,
        i.linkedin, i.twitter, i.tags, i.stage, i.notes,
        i.firm_id, f.name AS firm_name,
        i.created_at, i.updated_at
      FROM investors i
      LEFT JOIN firms f ON f.id = i.firm_id
      ${whereSql}
      ORDER BY i.updated_at DESC
      LIMIT $${p++} OFFSET $${p++};
      `,
      [...params, lim, off]
    );

    // total
    const totalRows = await sql.query(
      `
      SELECT COUNT(*)::int AS count
      FROM investors i
      LEFT JOIN firms f ON f.id = i.firm_id
      ${whereSql};
      `,
      params
    );
    const total = totalRows[0]?.count ?? 0;

    return { items, total, limit: lim, offset: off };
  });

  // ----- GET ONE -----
  app.get("/:id", { preHandler: [app.auth] }, async (req, reply) => {
    const { id } = req.params;

    const investorRows = await sql.query(
      `
      SELECT i.*, f.name AS firm_name, f.website AS firm_website
      FROM investors i
      LEFT JOIN firms f ON f.id = i.firm_id
      WHERE i.id = $1
      LIMIT 1;
      `,
      [id]
    );
    if (!investorRows.length) return reply.code(404).send({ error: "Investor not found" });

    const investments = await sql.query(
      `
      SELECT id, amount_usd, ownership_pct, date_invested, instrument, rationale, memo_url
      FROM investments
      WHERE investor_id = $1
      ORDER BY date_invested DESC;
      `,
      [id]
    );

    return { investor: investorRows[0], investments };
  });

  // ----- CREATE -----
  app.post("/", { preHandler: [app.auth] }, async (req, reply) => {
    const {
      firmId = null,
      firstName, lastName,
      title = null, email = null, phone = null,
      linkedin = null, twitter = null,
      tags = [], stage = "RESEARCH", notes = null
    } = req.body ?? {};

    if (!firstName || !lastName) {
      return reply.code(400).send({ error: "firstName and lastName are required" });
    }

    const tagArr = toArray(tags);

    const rows = await sql.query(
      `
      INSERT INTO investors
        (firm_id, first_name, last_name, title, email, phone, linkedin, twitter, tags, stage, notes)
      VALUES
        ($1,      $2,         $3,        $4,    $5,    $6,    $7,       $8,      $9,   $10,   $11)
      RETURNING *;
      `,
      [firmId || null, firstName, lastName, title, email, phone, linkedin, twitter, tagArr, stage, notes]
    );
    return reply.code(201).send({ investor: rows[0] });
  });

  // ----- UPDATE (partial) -----
  app.patch("/:id", { preHandler: [app.auth] }, async (req, reply) => {
    const { id } = req.params;
    const payload = req.body ?? {};

    const allowed = {
      firm_id: true,
      first_name: true,
      last_name: true,
      title: true,
      email: true,
      phone: true,
      linkedin: true,
      twitter: true,
      tags: true,
      stage: true,
      notes: true
    };

    const sets = [];
    const params = [];
    let p = 1;
    for (const [k, v] of Object.entries(payload)) {
      if (!allowed[k]) continue;
      if (k === "tags") {
        sets.push(`tags = $${p++}`);
        params.push(toArray(v));
      } else {
        sets.push(`${k} = $${p++}`);
        params.push(v);
      }
    }
    if (!sets.length) return reply.code(400).send({ error: "No updatable fields provided" });

    params.push(id);
    const updated = await sql.query(
      `
      UPDATE investors
      SET ${sets.join(", ")}
      WHERE id = $${p}
      RETURNING *;
      `,
      params
    );

    if (!updated.length) return reply.code(404).send({ error: "Investor not found" });
    return { investor: updated[0] };
  });

  // ----- DELETE -----
  app.delete("/:id", { preHandler: [app.auth] }, async (req, reply) => {
    const { id } = req.params;
    const res = await sql.query(`DELETE FROM investors WHERE id = $1 RETURNING id;`, [id]);
    if (!res.length) return reply.code(404).send({ error: "Investor not found" });
    return { ok: true };
  });

  // ----- MOVE STAGE -----
  app.patch("/:id/stage", { preHandler: [app.auth] }, async (req, reply) => {
    const { id } = req.params;
    const { stage } = req.body ?? {};
    if (!stage) return reply.code(400).send({ error: "stage is required" });

    const res = await sql.query(
      `UPDATE investors SET stage = $1, updated_at = now() WHERE id = $2 RETURNING id, stage, updated_at;`,
      [stage, id]
    );
    if (!res.length) return reply.code(404).send({ error: "Investor not found" });
    return { investor: res[0] };
  });

  // ----- INVESTMENTS: list & create -----
  app.get("/:id/investments", { preHandler: [app.auth] }, async (req) => {
    const { id } = req.params;
    const rows = await sql.query(
      `
      SELECT id, amount_usd, ownership_pct, date_invested, instrument, rationale, memo_url
      FROM investments
      WHERE investor_id = $1
      ORDER BY date_invested DESC;
      `,
      [id]
    );
    return { items: rows };
  });

  app.post("/:id/investments", { preHandler: [app.auth] }, async (req, reply) => {
    const { id } = req.params;
    const {
      firmId = null, amountUsd, ownershipPct = null,
      dateInvested, instrument = null, rationale = null, memoUrl = null
    } = req.body ?? {};

    if (!amountUsd || !dateInvested) {
      return reply.code(400).send({ error: "amountUsd and dateInvested are required" });
    }

    const exists = await sql.query(`SELECT 1 FROM investors WHERE id = $1 LIMIT 1;`, [id]);
    if (!exists.length) return reply.code(404).send({ error: "Investor not found" });

    const rows = await sql.query(
      `
      INSERT INTO investments
        (investor_id, firm_id, amount_usd, ownership_pct, date_invested, instrument, rationale, memo_url)
      VALUES
        ($1,          $2,      $3,         $4,            $5,            $6,         $7,        $8)
      RETURNING *;
      `,
      [id, firmId || null, amountUsd, ownershipPct, dateInvested, instrument, rationale, memoUrl]
    );
    return reply.code(201).send({ investment: rows[0] });
  });

  // ----- SUMMARY VIEW -----
  app.get("/summary/current", { preHandler: [app.auth] }, async () => {
    const rows = await sql.query(
      `SELECT * FROM current_investors_summary ORDER BY total_invested_usd DESC, last_name ASC NULLS LAST;`
    );
    return { items: rows };
  });
}
