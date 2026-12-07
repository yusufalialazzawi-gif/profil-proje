# Production-Ready Full-Stack Portfolio & Client Management Platform for "Sayif"

Official portfolio website and client management platform for **Sayif — Full-Stack Developer & Video Editor** (started programming in 2025).

## Tech Architecture

### Frontend
- **Framework:** React.js (Vite Single Page Application)
- **Routing:** React Router v6
- **Styling:** Tailwind CSS + Vanilla CSS custom design system with dynamic CSS root variables for Light and Dark modes
- **Icons:** Lucide React
- **Real-Time:** Socket.IO Client for online messenger & instant notifications
- **Analytics Charts:** Recharts

### Backend
- **Server:** Node.js + Express.js REST API
- **Real-Time:** Socket.IO WebSocket Server
- **Database ORM:** Prisma ORM (Configured with SQLite for instant zero-config local running; 100% compatible with PostgreSQL)
- **Authentication:** JWT Access & Refresh Tokens + HttpOnly Secure Cookies + Role-Based Access Control (`SUPER_ADMIN`, `ADMIN`, `EDITOR`, `SUPPORT`, `CLIENT`)
- **File Uploads:** Multer direct device file upload system to backend `/uploads` (images, videos, PDFs, CVs, certificates, attachments)
- **Email Notifications:** Nodemailer SMTP integration
- **System Backups:** Full ZIP backup generator (database + uploaded media files)

---

## Folder Structure

```text
project-root/
│
├── frontend/                 # React SPA frontend client
│   ├── public/               # Favicon & assets
│   ├── src/
│   │   ├── components/       # HeroSection, Navbar, Footer, ProjectCard, VideoCard, ProjectTimeline, ChatWidget, AppointmentModal
│   │   ├── contexts/         # AuthContext, ThemeContext, LanguageContext, SocketContext
│   │   ├── pages/            # Public Portfolio pages (Home, About, Skills, Services, ServiceRequest, Projects, Videos, Gallery, Resume, Certificates, Testimonials, Blog, Contact, Legal)
│   │   ├── pages/client/     # Client Dashboard, Request tracking, Active Project Timelines, Account Settings
│   │   ├── pages/admin/      # Admin Overview, Content Editor, Theme Color Customizer, Projects, Videos, Services, Appointments, Chat, File Manager, Roles, Security Logs, Backups, Settings
│   │   ├── services/         # Axios API client with JWT auto-refresh interceptor
│   │   └── styles/           # Global design system & theme variable overrides
│   └── package.json
│
├── backend/                  # Node.js Express REST API & WebSockets server
│   ├── src/
│   │   ├── config/           # Database, JWT, Multer storage configs
│   │   ├── controllers/      # Auth, Projects, Videos, Services, Requests, Appointments, Chat, Blog, Content, File Manager, Analytics, Backup, Logs
│   │   ├── middleware/       # Auth JWT, Role Guard, File Validator, Central Error Handler
│   │   ├── routes/           # RESTful API endpoints
│   │   ├── services/         # Socket.IO handlers, Email SMTP, System Backup ZIP Service
│   │   └── server.js         # HTTP & WebSockets Server entry point
│   ├── prisma/               # Database schema & seed script (`seed.js`)
│   ├── uploads/              # Local storage for direct device uploads
│   └── test/                 # Automated test suite (`api.test.js`)
│
├── database/                 # PostgreSQL schema DDL & seeds
│   └── schema.sql
├── README.md
└── .env.example
```

---

## Features Checklist

- [x] **Public Portfolio:** Animated geometric hero (NO music/audio), About Sayif (started 2025), Skills breakdown, Services catalog, Projects showcase with detail pages, Videos portfolio (short & long classification with standard browser video player), Gallery lightbox, Certificates, Resume & CV downloads, Testimonials with star ratings, Blog in EN/TR with per-post SEO meta, Contact form + Quick social links.
- [x] **Multilingual Support:** English (default) & Turkish with instant switcher and complete database-driven text customization.
- [x] **Light/Dark Mode & Live Color Editor:** Smooth transitions with full live color palette controls (Primary, Secondary, Background, Card, Text) from Admin Dashboard.
- [x] **Client Accounts & Dashboard:** JWT Auth (Access & Refresh tokens), Service request submission with file attachment, request status tracker with audit history, project stage timeline visualizer (Planning → Design → Dev → Testing → Review → Completed), direct real-time chat, appointment bookings, profile management.
- [x] **Admin Dashboard:** Multi-role authorization (Super Admin, Admin, Editor, Support), visitor traffic analytics charts (Recharts), full text content editor, live theme editor, central Media File Manager, customizable service request pipeline statuses, live messenger, appointment approval & working hours availability manager, backup ZIP generator & restore, security & activity audit logs.
- [x] **Direct File Uploads:** Upload images, videos, CV PDFs, and certificates directly from the device to `/uploads`.

---

## Getting Started Locally

### 1. Environment Setup
Copy `.env.example` to `.env` in both `/backend` and `/frontend`:

```bash
# Backend .env
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="sayif_portfolio_jwt_secret_key_2025_prod_secure_99"
JWT_REFRESH_SECRET="sayif_portfolio_jwt_refresh_secret_key_2025_prod_secure_99"
FRONTEND_URL="http://localhost:5173"
BACKEND_URL="http://localhost:5000"
```

### 2. Backend Setup & Seed
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:push
npm run seed
npm run dev
```

### 3. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## Initial Default Accounts

| Role | Email | Password |
|---|---|---|
| **Super Admin** | `admin@sayif.dev` | `Admin123!` |
| **Client** | `client@sayif.dev` | `Client123!` |

---

## Running Automated Tests
```bash
cd backend
npm test
```
