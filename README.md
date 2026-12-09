# Sayif — Full-Stack Portfolio & 60fps Video Showcase Platform

> Production-ready, trilingual (**Arabic RTL · English · Turkish**) full-stack portfolio, 60fps music-free video showcase, and client management platform built with React, Vite, Tailwind CSS, Node.js, Express, Socket.IO, and Prisma.

---

## Key Highlights

- **Trilingual Experience (`AR / EN / TR`):** Native RTL Arabic default with instant switching to English and Turkish (`LTR`), powered by a centralized dictionary and database-backed content.
- **High-Performance Video Showcase (`/videos`):**
  - **Custom Data Structures:** `VideoIndexMap` ($O(1)$ ID/URL lookup), `VideoFavoritesSet` ($O(1)$ duplicate-safe favorites), `PlaylistQueue` (head-pointer FIFO queue with amortized compaction), and `CategoryTree` (hierarchical parent/child filtering).
  - **Algorithms:** Arabic-normalized relevance search, iterative bottom-up Merge Sort ($O(n \log n)$ guaranteed), `Set`-based duplicate detection ($O(n)$), and tag-intersection related-video recommendations.
  - **Streaming & Media Performance:** HTTP `206 Partial Content` Range streaming, WebP thumbnails (`6–33 KB`), `loading="lazy"`, zero autoplay.
- **Optimized Frontend Bundle:** Route-level `React.lazy` + `Suspense` code splitting and Vite `manualChunks` (`vendor-react`, `vendor-motion`, `vendor-icons`, `vendor-charts`), reducing the initial entry JS bundle from `1,114.81 kB` (`316.01 kB` gzip) down to `193.52 kB` (`64.08 kB` gzip) (**-82.6%**).
- **Arabic-First Admin Portal (`/admin`):** Role-based access control, full create/edit/delete management with optional fields, Recharts analytics, live theme/content editors, and ZIP backups.
- **Client Portal (`/client`):** Service requests with file uploads, stage timeline tracking, appointment booking, and real-time Socket.IO chat.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, React Router v6, Tailwind CSS, Framer Motion, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, Socket.IO, Prisma ORM (SQLite / PostgreSQL compatible), Multer, JWT |
| **Media & Performance** | FFmpeg WebP thumbnails, HTTP Range video streaming, Route Code Splitting, `prefers-reduced-motion` |

---

## Project Structure

```text
├── frontend/
│   ├── public/                # Optimized WebP portraits & video thumbnails
│   └── src/
│       ├── algorithms/        # videoAlgorithms.js (search, mergeSort, recommendations, dedup)
│       ├── dataStructures/    # VideoIndexMap, VideoFavoritesSet, PlaylistQueue, CategoryTree
│       ├── hooks/             # useVideosPortfolio.js
│       ├── components/        # HeroSection, Navbar, Footer, videos/*, ProjectCard, ChatWidget
│       ├── pages/             # Public, Client, and Arabic Admin Portal pages
│       └── utils/             # i18n.js (AR/EN/TR), videoFormatters.js
│
├── backend/
│   ├── prisma/                # schema.prisma & seed.js
│   └── src/                   # Express controllers, routes, middleware, Socket.IO & backup services
│
└── database/                  # SQL schema reference
```

---

## Local Development

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
