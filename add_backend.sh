#!/usr/bin/env bash
set -euo pipefail

# make a backend folder next to the frontend
mkdir -p backend
cd backend

cat > .gitignore <<'EOF'
node_modules/
.env*
npm-debug.log*
EOF

cat > package.json <<'EOF'
{
  "name": "investor-crm-api",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "nodemon --watch . index.js",
    "start": "node index.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "fastify": "^4.28.1",
    "fastify-cors": "^8.5.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.7"
  }
}
EOF

cat > .env.example <<'EOF'
PORT=4000
# DATABASE_URL="postgresql://USER:PASSWORD@YOUR-NEON-HOST/YOUR_DB?sslmode=require&pgbouncer=true"
EOF

cat > index.js <<'EOF'
import Fastify from "fastify";
import cors from "cors";
import 'dotenv/config';

const app = Fastify({ logger: true });
const PORT = Number(process.env.PORT || 4000);

// Minimal CORS via Express-style middleware (wrapped)
app.addHook('onRequest', (req, reply, done) => {
  cors({ origin: true, credentials: true })(req.raw, reply.raw, done);
});

// Health
app.get("/api/health", async () => ({ ok: true }));

// Example routes (mock data for now)
app.get("/api/investors", async () => ([
  // later: fetch from DB
  // { id: "inv_1", name: "Jane Doe", firm: "Acme Ventures" }
]));

app.post("/api/contact", async (request) => {
  // later: enqueue email send, etc.
  const body = request.body;
  return { received: true, body };
});

app.listen({ port: PORT, host: "0.0.0.0" })
  .then(addr => app.log.info(`API listening on ${addr}`))
  .catch(err => { app.log.error(err); process.exit(1); });
EOF

echo "Backend created.

Next:
  cd backend
  cp .env.example .env
  npm install
  npm run dev
"
