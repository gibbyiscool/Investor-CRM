
# Investor CRM

Investor CRM is a modern, full-stack CRM application for investors, built with React (Vite + JavaScript + Tailwind) on the frontend and Fastify (Node.js) on the backend. It features JWT authentication, PostgreSQL (via Neon), and a modular architecture for rapid development and clean code.

## Features
- **Frontend**: React SPA, React Router, Tailwind CSS, Axios for API calls
- **Backend**: Fastify server, modular route plugins, JWT auth, PostgreSQL via Neon
- **API Proxy**: Vite proxies `/api` requests to backend
- **Auth**: JWT-based, stored in localStorage
- **Pages**: Modular, each route in `src/pages/`
- **Sidebar Navigation**: Controlled via `Sidebar.jsx` and `navItems` in `app.jsx`
- **Styling**: Tailwind CSS, shared styles in `src/styles/index.css`
- **API Calls**: Use `src/lib/http.js` (Axios instance)
- **Database**: Direct SQL via Neon, no ORM

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Frontend Setup
```bash
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Seeding Demo User
```bash
curl -X POST http://localhost:3000/api/auth/dev/seed
```
Creates demo user: `demo@crm.dev` / `demo123`

## Project Structure
```
Investor-CRM/
├── backend/
│   ├── db.js
│   ├── index.js
│   ├── routes/
│   └── ...
├── public/
├── src/
│   ├── app.jsx
│   ├── auth/
│   ├── components/
│   ├── lib/
│   ├── pages/
│   ├── styles/
│   └── ...
├── package.json
├── README.md
└── ...
```

## Key Files & References
- **Frontend entry**: `src/index.jsx`, `src/app.jsx`
- **Backend entry**: `backend/index.js`
- **Auth logic**: `src/auth/AuthContext.jsx`, `backend/routes/auth.js`
- **API client**: `src/lib/http.js`
- **Sidebar**: `src/components/Sidebar.jsx`
- **DB access**: `backend/db.js`

## Development Workflows
- **Frontend**
	- Start: `npm run dev`
	- Build: `npm run build`
	- Preview: `npm run preview`
- **Backend**
	- Setup: `cd backend && cp .env.example .env && npm install`
	- Start (dev): `npm run dev`
	- Start (prod): `npm start`

## Extending the App
- Add new pages in `src/pages/` and wire them in `src/app.jsx`
- Add new backend routes in `backend/routes/` and register in `backend/index.js`
- Use `src/lib/http.js` for all API calls


## Features Needed for Completion
- [ ] Investor directory: CRUD for investors, search/filter, import/export
- [ ] Deal pipeline: Stages, notes, activity tracking, drag-and-drop UI
- [ ] Email integration: Send, receive, and log emails (Mailgun/SendGrid/SES)
- [ ] Sequences: Automated email sequences and scheduling
- [ ] Tasks: Assign, track, and complete tasks linked to investors/deals
- [ ] Analytics dashboard: Key metrics, charts, and reporting
- [ ] Settings: User profile, notification preferences, integrations
- [ ] User management: Roles, permissions, multi-user support
- [ ] Audit log: Track changes and activity
- [ ] Mobile responsiveness: Fully usable on mobile devices
- [ ] Error handling: User-friendly error messages and edge case coverage
- [ ] Documentation: API docs, user guides, onboarding walkthrough

## What Needs to Be Completed
- [ ] **Backend**: Add more route documentation and example requests/responses
- [ ] **Frontend**: Add screenshots and UI/UX walkthrough
- [ ] **Testing**: Add instructions for running tests (if/when available)
- [ ] **Deployment**: Add deployment instructions for production (Vercel, Railway, etc.)
- [ ] **Contributing**: Add contributing guidelines

## License
MIT
