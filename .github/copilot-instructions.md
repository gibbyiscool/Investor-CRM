# Copilot Instructions for Investor CRM

## Overview
Investor CRM is a full-stack, single-app CRM for investors, built with React (Vite + JavaScript + Tailwind) for the frontend and Fastify (Node.js) for the backend API. The project is structured for clarity and rapid iteration, with a focus on developer experience and modern UI/UX.

## Architecture
- **Frontend** (`src/`): React SPA using React Router, Tailwind CSS, and Axios for API calls. All navigation and page logic is in `src/app.jsx` and `src/pages/`.
- **Backend** (`backend/`): Fastify server with modular route plugins. Uses PostgreSQL via Neon serverless driver (`db.js`). Auth is JWT-based, with routes in `backend/routes/auth.js`.
- **API Proxy**: Vite proxies `/api` requests to the backend (see `vite.config.js`).

## Key Patterns & Conventions
- **Auth**: JWT tokens are issued by `/api/auth/login` and stored in `localStorage` (`auth/AuthContext.jsx`). Use the `http` Axios instance for authenticated requests.
- **Pages**: Each route/page is a file in `src/pages/`. Add new pages and wire them in `src/app.jsx`.
- **Sidebar Navigation**: Controlled via `src/components/Sidebar.jsx` and the `navItems` array in `app.jsx`.
- **Styling**: Use Tailwind classes. Shared styles/components in `src/styles/index.css` and `@layer components`.
- **API Calls**: Use `src/lib/http.js` (Axios instance) for all API requests. Handles base URL and auth headers.
- **Backend Routes**: Register new route modules in `backend/index.js`. Use Fastify plugins for modularity.
- **Database**: Use the `sql` export from `backend/db.js` for queries. Tables are created on-demand in route modules.

## Developer Workflows
- **Frontend**:  
  - Start: `npm run dev`  
  - Build: `npm run build`  
  - Preview: `npm run preview`
- **Backend**:  
  - Setup: `cd backend && cp .env.example .env && npm install`  
  - Start (dev): `npm run dev`  
  - Start (prod): `npm start`
- **Seeding Demo User**: POST to `/api/auth/dev/seed` to create demo@crm.dev / demo123.

## Project-Specific Notes
- **No Prisma, no workspaces**: Direct SQL via Neon, no ORM.
- **Auth Required**: All app routes except `/login` require authentication (`RequireAuth.jsx`).
- **Error Handling**: API returns JSON errors with `error` and `message` fields. Handle 401 by redirecting to `/login`.
- **Extending**: To add new domains (e.g., investors, settings), create a new route file in `backend/routes/` and register it in `backend/index.js`.
- **Frontend/Backend Integration**: All API endpoints are under `/api/`. Use the proxy for local dev; set `VITE_API_URL` for remote API.

## References
- **Frontend entry**: `src/index.jsx`, `src/app.jsx`
- **Backend entry**: `backend/index.js`
- **Auth logic**: `src/auth/AuthContext.jsx`, `backend/routes/auth.js`
- **API client**: `src/lib/http.js`
- **Sidebar**: `src/components/Sidebar.jsx`
- **DB access**: `backend/db.js`

---

For more, see `README.md` and comments in key files. When in doubt, follow the patterns in existing files and keep the UI/UX modern and minimal.