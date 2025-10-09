// backend/index.js
import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import 'dotenv/config';

// Route modules
import authRoutes from "./routes/auth.js";          // public auth endpoints (login, etc.)
import investorRoutes from "./routes/investors.js"; // CRUD + pipeline moves
import settingsRoutes from "./routes/settings.js";  // manage statuses/options (future)
import sequencesRoutes from "./routes/sequences.js";
import mailRoutes from "./routes/mail.js";
import analyticsRoutes from "./routes/analytics.js";


// ---- App setup ----
const app = Fastify({
  logger: {
    transport: process.env.NODE_ENV === "development"
      ? { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:standard" } }
      : undefined,
    level: process.env.LOG_LEVEL || "info"
  }
});

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "dev-super-secret-change-me";

// CORS (dev-friendly; tighten in prod)
console.log("🔧 Loading CORS middleware...");
await app.register(cors, {
  origin: true,
  credentials: true,
  allowedHeaders: ["Authorization", "Content-Type"],
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"]
});
console.log("✅ CORS middleware loaded");

// JWT
console.log("🔐 Loading JWT authentication...");
await app.register(jwt, { secret: JWT_SECRET });
console.log("✅ JWT authentication loaded");

// Auth guard decoration
app.decorate("auth", async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch {
    return reply.code(401).send({ error: "Unauthorized" });
  }
});

// Health & meta
app.get("/api/health", async () => ({ ok: true }));
app.get("/api/version", async () => ({
  name: "investor-crm-api",
  version: "0.1.0",
  env: process.env.NODE_ENV || "development"
}));

// ---- Routes ----
console.log("\n📦 Loading API routes...\n");

// Public auth (login); everything else should generally be behind app.auth
console.log("  → Loading Auth routes...");
await app.register(authRoutes, { prefix: "/api/auth" });
console.log("  ✅ Auth routes loaded");

// Protected domains
console.log("  → Loading Investors routes...");
await app.register(investorRoutes, { prefix: "/api/investors" });
console.log("  ✅ Investors routes loaded");

console.log("  → Loading Settings routes...");
await app.register(settingsRoutes, { prefix: "/api/settings" });
console.log("  ✅ Settings routes loaded");

console.log("  → Loading Sequences routes...");
await app.register(sequencesRoutes, { prefix: "/api/sequences"} );
console.log("  ✅ Sequences routes loaded");

console.log("  → Loading Analytics routes...");
await app.register(analyticsRoutes, { prefix: "/api/analytics" });
console.log("  ✅ Analytics routes loaded");

console.log("  → Loading Mail routes...");
await app.register(mailRoutes, { prefix: "/api/mail" });
console.log("  ✅ Mail routes loaded");

console.log("\n✨ All routes loaded successfully\n");

// Not found handler
app.setNotFoundHandler((req, reply) => {
  reply.code(404).send({ error: "Not Found", path: req.url });
});

// Error handler (simple)
app.setErrorHandler((err, req, reply) => {
  req.log.error({ err }, "Unhandled error");
  const status = err.statusCode || 500;
  reply.code(status).send({
    error: err.name || "Error",
    message: err.message || "Unexpected error",
    status
  });
});

// Graceful shutdown
async function start() {
  try {
    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`\n🚀 API server running on http://localhost:${PORT}\n`);
    app.log.info(`API listening on http://localhost:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

process.on("SIGTERM", () => app.close());
process.on("SIGINT", () => app.close());

start();