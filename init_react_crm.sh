#!/usr/bin/env bash
set -euo pipefail

APP_NAME="investor-crm"
echo "Scaffolding ${APP_NAME} (React + Vite, JS, Tailwind)…"
mkdir -p "$APP_NAME"
cd "$APP_NAME"

# --- Root files ---
cat > .gitignore <<'EOF'
node_modules/
dist/
.vscode/
.idea/
.DS_Store
.env*
npm-debug.log*
EOF

cat > README.md <<'EOF'
# Investor CRM (Frontend)

Single-app React (Vite + JavaScript) with Tailwind.
No workspaces. No Prisma. File structure + empty page files.

## Scripts
- npm run dev     # start Vite dev server
- npm run build   # production build
- npm run preview # preview the build

Tailwind is wired in src/styles/index.css and tailwind.config.js.
EOF

cat > package.json <<'EOF'
{
  "name": "investor-crm",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.7.7",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.2",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.13",
    "vite": "^5.4.8"
  }
}
EOF

# --- Vite config (JS) ---
cat > vite.config.js <<'EOF'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()]
  // If you add a backend later, you can proxy it like:
  // server: { proxy: { "/api": "http://localhost:4000" } }
});
EOF

# --- Tailwind / PostCSS ---
cat > tailwind.config.js <<'EOF'
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  darkMode: "class",
  plugins: []
};
EOF

cat > postcss.config.js <<'EOF'
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
EOF

# --- App skeleton (no page content yet) ---
mkdir -p public src/{components,pages,styles,lib}
cat > index.html <<'EOF'
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Investor CRM</title>
  </head>
  <body class="bg-neutral-950 text-neutral-100">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
EOF

cat > src/styles/index.css <<'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { color-scheme: dark; }
EOF

cat > src/main.jsx <<'EOF'
import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./app.jsx";

createRoot(document.getElementById("root")).render(<App />);
EOF

# Per your request: set up app.jsx (simple shell, no routes/pages wired yet)
cat > src/app.jsx <<'EOF'
import React from "react";

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800">
        <div className="max-w-6xl mx-auto p-4 flex items-center gap-4">
          <div className="font-semibold">Investor CRM</div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-6">
        {/* Add routing and pages later */}
      </main>
    </div>
  );
}
EOF

# Empty page files (intentionally no exports or content yet)
touch src/pages/Pipeline.jsx
touch src/pages/Directory.jsx
touch src/pages/Investors.jsx
touch src/pages/Sequences.jsx
touch src/pages/Tasks.jsx

# Optional placeholders for lib + components (empty)
touch src/lib/http.js
touch src/components/.gitkeep

echo "Installing dependencies with npm…"
npm install

echo "Done!

Next:
  npm run dev
Open http://localhost:5173
"
