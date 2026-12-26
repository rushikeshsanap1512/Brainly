# Brainly — Personal Second Brain

Brainly is a full-stack personal knowledge hub where you can save, organize, search, and publicly share YouTube videos, X/Twitter posts, articles, documents, and standalone notes.

## Live Demo

- **Live Website:** [https://brainly-nine-pi.vercel.app](https://brainly-nine-pi.vercel.app)
- **Backend API:** [https://brainly-o1yl.onrender.com](https://brainly-o1yl.onrender.com)
- **API Health Check:** [https://brainly-o1yl.onrender.com/api/v1/health](https://brainly-o1yl.onrender.com/api/v1/health)

> **Note:** The backend is hosted on Render's free tier, so the first request after inactivity may take ~30–50 seconds to wake up.

## Features

- **Secure Authentication**: Username/password signup & signin using `bcryptjs` password hashing, `Zod` schema validation, and signed `JWT` tokens (7-day expiry).
- **Multi-Format Content Vault**: Save YouTube videos (with inline player embeds for `youtube.com/watch`, `youtu.be`, and `shorts`), X/Twitter posts, web articles, documents, and standalone notes.
- **Smart Organization**: Add custom `#tags`, pin high-priority items to the top, edit saved entries anytime, and filter by category or tag.
- **Instant Search**: Filter across titles, notes, URLs, and tags in real time (press `/` to focus search).
- **One-Click Public Sharing**: Generate a cryptographically random read-only share URL (`/share/:hash`) to share your collection with others, and revoke it anytime.
- **Responsive UI**: Clean desktop sidebar + mobile drawer layout built with React, TypeScript, and Tailwind CSS.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript, Mongoose, Zod, bcryptjs, JSON Web Tokens |
| **Database** | MongoDB (MongoDB Atlas) |
| **Deployment** | Vercel (Frontend) + Render (Backend) |

## Project Structure

```text
Brainly/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server, CORS, health check, route mounting
│   │   ├── config.ts             # Environment variable loader & validation
│   │   ├── db.ts                 # Mongoose schemas (User, Content, Link) & indexes
│   │   ├── middleware/auth.ts    # JWT Bearer authentication middleware
│   │   ├── routes/
│   │   │   ├── auth.ts           # /signup, /signin, /me
│   │   │   ├── content.ts        # CRUD + pin toggle + search/filter
│   │   │   └── brain.ts          # Share link toggle & public read-only view
│   │   ├── validators/schemas.ts # Zod validation schemas
│   │   └── utils/random.ts       # Crypto-based URL-safe share hash generator
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── api/client.ts         # Axios client with auth interceptor
    │   ├── context/AuthContext.tsx
    │   ├── components/           # Sidebar, ContentCard, ContentModal, ShareModal, Toast
    │   ├── pages/                # Landing, Signin, Signup, Dashboard, SharedBrain
    │   └── utils/links.ts        # Safe YouTube/domain/X URL parsers
    ├── vercel.json               # SPA rewrite rules for Vercel
    ├── .env.example
    └── package.json
```

## API Endpoints

### Auth
- `POST /api/v1/signup` — Create a new account (returns JWT + user profile)
- `POST /api/v1/signin` — Authenticate an existing user (returns JWT + user profile)
- `GET /api/v1/me` — Fetch the currently logged-in user (Protected)

### Content (Protected)
- `GET /api/v1/content` — List user's saved items (supports `?type=`, `?tag=`, `?search=`, `?pinned=true`)
- `POST /api/v1/content` — Save a new link or note
- `PUT /api/v1/content/:id` — Update an existing item
- `PATCH /api/v1/content/:id/pin` — Toggle pin status
- `DELETE /api/v1/content/:id` — Delete an item

### Public Sharing
- `GET /api/v1/brain/share/status` — Check whether public sharing is active (Protected)
- `POST /api/v1/brain/share` — Enable or disable public sharing (`{ "share": true | false }`) (Protected)
- `GET /api/v1/brain/:shareLink` — Fetch a user's public read-only brain

## Local Setup

### Prerequisites
- Node.js 18+ and npm
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/Brainly.git
cd Brainly
```

### 2. Run the Backend
```bash
cd backend
npm install
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET in .env
npm run dev
```
The API server will start on `http://localhost:3000`.

### 3. Run the Frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The web app will open at `http://localhost:5173`.

## Deployment

- **Backend (Render)**: Create a Web Service with Root Directory `backend`, Build Command `npm install && npm run build`, Start Command `npm start`, and set `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL` (your Vercel URL).
- **Frontend (Vercel)**: Import the repo with Root Directory `frontend`, Framework Preset `Vite`, and set `VITE_API_URL` to your Render backend URL.
