# Connections Tree CRM

A full-stack CRM platform built for real estate brokers — manage contacts, properties, deals, appointments, and tasks in one place.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Next.js 14 App Router (API-only) |
| ORM | Prisma 5 + SQLite |
| Auth | JWT (jose) + bcryptjs |
| Validation | Zod |
| Frontend | Vite + React 18 + TypeScript |
| Server state | TanStack Query v5 |
| Client state | Zustand + persist |
| Forms | React Hook Form + Zod |
| Styling | Tailwind CSS 3 (custom design tokens) |
| Animations | Framer Motion |
| Charts | Recharts |
| Routing | React Router v6 |

## Project Structure

```
crm/
├── backend/          # Next.js 14 API server (port 3001)
│   ├── prisma/       # Schema + migrations + seed
│   └── src/app/api/  # auth, contacts, properties, deals, activities, appointments, tasks, documents, dashboard
└── frontend/         # Vite + React 18 (port 5173)
    └── src/
        ├── pages/    # Login, Dashboard, Contacts, Properties, Pipeline (Kanban), Calendar, Tasks, Documents
        ├── components/
        └── store/
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Install all dependencies
cd backend && npm install
cd ../frontend && npm install
```

### Environment Setup

Create `backend/.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
FRONTEND_URL="http://localhost:5173"
```

### Database

```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### Running

```bash
# Backend (port 3001)
cd backend && npm run dev

# Frontend (port 5173)
cd frontend && npm run dev
```

Or from the project root:

```bash
npm run dev
```

### Default Credentials

```
Email: admin@connectionstree.com
Password: admin123
```

## Features

- **Dashboard** — KPIs, pipeline chart, upcoming appointments, recent activity
- **Contacts** — searchable list with pagination, detail view with linked deals and tasks
- **Properties** — property grid with filters and detail view
- **Pipeline** — 7-stage Kanban board for deal management
- **Calendar** — monthly grid with appointment scheduling
- **Tasks** — priority/status task list
- **Documents** — document upload and listing
- **Mobile-first** — bottom tab nav, drawer sidebar, bottom-sheet modals

## License

Private — All rights reserved.
