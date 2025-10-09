// backend/routes/auth.js
import { sql } from "../db.js";
import bcrypt from "bcryptjs";

/** Ensure users table exists (simple bootstrap; you can move this to a migration later) */
async function ensureUsersTable() {
  await sql/*sql*/`
  CREATE TABLE IF NOT EXISTS users (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email        text UNIQUE NOT NULL,
    password_hash text NOT NULL,
    name         text,
    created_at   timestamptz NOT NULL DEFAULT now()
  );
  `;
}

/** Normalize emails */
const normEmail = (e = "") => e.trim().toLowerCase();

/** Route plugin */
export default async function authRoutes(app) {
  await ensureUsersTable();

  // PUBLIC: Register (dev-only convenience; remove/guard later)
  app.post("/register", async (req, reply) => {
    const { email, password, name } = req.body || {};
    const e = normEmail(email);
    if (!e || !password) {
      return reply.code(400).send({ error: "Email and password are required." });
    }
    const hash = await bcrypt.hash(password, 10);
    try {
      const rows = await sql/*sql*/`
        INSERT INTO users (email, password_hash, name)
        VALUES (${e}, ${hash}, ${name || null})
        RETURNING id, email, name, created_at;
      `;
      return reply.code(201).send({ user: rows[0] });
    } catch (err) {
      if (String(err.message || "").includes("duplicate key")) {
        return reply.code(409).send({ error: "Email already registered." });
      }
      req.log.error({ err }, "register failed");
      return reply.code(500).send({ error: "Registration failed." });
    }
  });

  // PUBLIC: Login -> { token }
  app.post("/login", async (req, reply) => {
    const { email, password } = req.body || {};
    const e = normEmail(email);
    if (!e || !password) {
      return reply.code(400).send({ error: "Email and password are required." });
    }

    const rows = await sql/*sql*/`
      SELECT id, email, name, password_hash
      FROM users
      WHERE email = ${e}
      LIMIT 1;
    `;
    const user = rows[0];
    if (!user) return reply.code(401).send({ error: "Invalid credentials." });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return reply.code(401).send({ error: "Invalid credentials." });

    const token = app.jwt.sign(
      { sub: user.id, email: user.email, name: user.name || "" },
      { expiresIn: "7d" }
    );

    return reply.send({ token });
  });

  // PROTECTED: Who am I?
  app.get("/me", { preHandler: [app.auth] }, async (req) => {
    // req.user is set by fastify-jwt
    // Refresh minimal user fields from DB (optional)
    const rows = await sql/*sql*/`
      SELECT id, email, name, created_at
      FROM users
      WHERE id = ${req.user.sub}
      LIMIT 1;
    `;
    return { user: rows[0] || null };
  });

  // PROTECTED: Change password (optional)
  app.post("/password", { preHandler: [app.auth] }, async (req, reply) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return reply.code(400).send({ error: "currentPassword and newPassword are required." });
    }
    const rows = await sql/*sql*/`
      SELECT password_hash FROM users WHERE id = ${req.user.sub} LIMIT 1;
    `;
    const user = rows[0];
    if (!user) return reply.code(404).send({ error: "User not found." });

    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) return reply.code(401).send({ error: "Invalid current password." });

    const hash = await bcrypt.hash(newPassword, 10);
    await sql/*sql*/`
      UPDATE users SET password_hash = ${hash} WHERE id = ${req.user.sub};
    `;
    return { ok: true };
  });

  // DEV: seed a demo account (only if not exists)
  app.post("/dev/seed", async (_req, reply) => {
    const email = "demo@crm.dev";
    const name = "Demo Founder";
    const pwd = "demo123";
    const exists = await sql/*sql*/`
      SELECT 1 FROM users WHERE email = ${email} LIMIT 1;
    `;
    if (!exists.length) {
      const hash = await bcrypt.hash(pwd, 10);
      await sql/*sql*/`
        INSERT INTO users (email, password_hash, name)
        VALUES (${email}, ${hash}, ${name});
      `;
    }
    return reply.send({ seeded: true, email, password: pwd });
  });
}
