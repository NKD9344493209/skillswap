# 💜 SkillSwap

**A peer-to-peer skill exchange. Teach what you know, learn what you love.**

SkillSwap matches people who can teach each other. List the skills you offer and the skills you want, get ranked "smart matches", swipe to like, and when two people like each other a **real-time chat** unlocks with a one-click video session and post-session ratings. Built as a full MERN-stack application with JWT auth, Socket.io, server-side validation and a test suite on both ends — deployed on Vercel (frontend) and Render (API).

🔗 **Live demo:** https://skillswap-opal.vercel.app

---

## 📸 Screenshots

| Login | Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Discover (swipe) | Real-time messages |
|---|---|
| ![Discover](docs/screenshots/discover.png) | ![Messages](docs/screenshots/messages.png) |

| Swap request dialog | Rate a partner |
|---|---|
| ![Swap request](docs/screenshots/browse-swap.png) | ![Rating](docs/screenshots/rating.png) |

| Profile with ratings | My swaps |
|---|---|
| ![Profile](docs/screenshots/profile.png) | ![Swaps](docs/screenshots/swaps.png) |

---

## ✨ Features

| Area | What it does |
|---|---|
| **Auth** | Register / login with bcrypt-hashed passwords and JWT (1-day expiry); token attached by an axios interceptor; protected routes on both the API and the React router; expired sessions redirect to login automatically; rate-limited auth endpoints |
| **Profile** | LinkedIn-style header with cover, avatar, headline, bio, and comma-separated skill lists (teach / learn) |
| **Smart matching** | Server-side scoring: users who teach what you want are candidates; two-way matches (they also want what you teach) score higher and are flagged "Perfect match" |
| **Dashboard** | Stats (skills taught / learning, pending requests, active swaps) and the ranked list of recommended partners |
| **Discover** | Tinder-style swipe deck built server-side from smart matches (falls back to everyone); likes **and passes are persisted**, so the deck never repeats; "It's a match!" popup when likes are mutual |
| **Browse** | Search users by skill (case-insensitive); click any skill they teach and pick one of yours in an in-app dialog to send a swap request |
| **Swaps** | Received / sent request lists with pending / accepted / rejected states; only the receiver can accept or reject |
| **Messages** | Match list + chat window with **real-time delivery over Socket.io** (JWT-authenticated socket, per-user rooms, polling fallback if the socket drops); **Start session** opens a Jitsi Meet room unique to the pair |
| **Ratings** | Rate a partner 1–5 stars with a comment after a session — only allowed between people who actually matched or swapped; averages shown on profiles, Browse cards and the swipe deck |
| **UX states** | Loading, error-with-retry and empty states on every page; a "waking up the server" hint for free-tier cold starts; toasts instead of `alert()`; modals instead of `prompt()`; 404 page |

---

## 🏗️ Architecture

```
┌──────────────────────┐        HTTPS / JSON        ┌──────────────────────┐        ┌─────────────┐
│  React 19 (CRA)      │  ───────────────────────▶  │  Express 5 API       │  ────▶ │  MongoDB    │
│  react-router v7     │   Authorization: Bearer    │  JWT auth middleware │        │  (Mongoose) │
│  axios · Vercel      │  ◀───────────────────────  │  Render              │        └─────────────┘
└──────────────────────┘                             └──────────────────────┘
```

**Data model** — `User` (skillsOffered[], skillsWanted[], headline, bio, rating, ratingCount) · `Like` and `Pass` (fromUser → toUser, unique per pair) · `SwapRequest` (fromUser, toUser, skillOffered, skillWanted, status) · `Message` (fromUser, toUser, text) · `Rating` (fromUser → toUser, stars, comment, unique per pair).

**Real-time** — the API attaches Socket.io to the same HTTP server. Clients authenticate the socket with their JWT in the handshake and join a private room `user:<id>`; `POST /api/messages` saves the message and emits it into both participants' rooms, so every open tab updates instantly.

**Matching algorithm** (`GET /api/users/matches`):

```
candidates  = users whose skillsOffered ∩ my.skillsWanted ≠ ∅
theyTeachMe = their offered skills I want
iTeachThem  = my offered skills they want
score       = |theyTeachMe| + 2·|iTeachThem|      → sorted descending, mutual = iTeachThem non-empty
```

A mutual like automatically creates an *accepted* SwapRequest between the pair so they appear in each other's Messages.

---

## 🔌 API

All routes except `/api/auth/*` require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → `{ token, user }` |
| GET | `/api/users/me` | My profile |
| PUT | `/api/users/me` | Update headline, bio, skills |
| GET | `/api/users` | All other users |
| GET | `/api/users/search?skill=` | Users who teach a skill |
| GET | `/api/users/matches` | Ranked smart matches |
| GET | `/api/users/discover` | Swipe deck: matches → everyone, minus liked/passed |
| POST | `/api/likes` | Like a user → `{ match: bool }` |
| POST | `/api/likes/pass` | Pass on a user (hidden from Discover) |
| GET | `/api/likes/matches` | Users who liked me back |
| POST | `/api/swaps` | Send swap request |
| GET | `/api/swaps` | `{ sent, received }` |
| PUT | `/api/swaps/:id` | Accept / reject (receiver only) |
| POST | `/api/messages` | Send message |
| GET | `/api/messages/:userId` | Conversation with a user |
| POST | `/api/ratings` | Rate a partner (1–5 + comment); partners only |
| GET | `/api/ratings/:userId` | Average, count and reviews for a user |
| GET | `/api/health` | Liveness check (public) |

Request bodies are validated with `express-validator`; failures return `400 { message }`. Auth endpoints are rate-limited (30 / 15 min per IP). Security headers via `helmet`.

---

## 🚀 Running locally

**Prerequisites:** Node 18+, a MongoDB connection string (Atlas free tier works).

```bash
git clone https://github.com/NKD9344493209/skillswap.git
cd skillswap
```

**Backend**

```bash
cd backend
npm install
cp .env.example .env        # then fill in MONGO_URI and JWT_SECRET
npm run dev                 # http://localhost:5000
```

**Frontend** (new terminal)

```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local
npm start                   # http://localhost:3000
```

Skip the `.env.local` step and the frontend talks to the deployed API on Render instead — handy for UI work without running Mongo.

### Tests

```bash
cd backend && npm test      # Jest + Supertest: auth, validation, matching, discover, likes→match, swaps, messages, ratings
cd frontend && npm test     # React Testing Library: route guard, 401 interceptor, login page
```

Backend tests run against a throwaway database at `MONGO_URI_TEST` (default `mongodb://127.0.0.1:27017/skillswap_test`).

---

## ☁️ Deployment

| Piece | Host | Notes |
|---|---|---|
| Frontend | Vercel | Root directory `frontend`, framework Create React App. `frontend/.env.production` points `REACT_APP_API_URL` at the Render API |
| Backend | Render | Web service, root `backend`, start command `npm start`; env vars `MONGO_URI`, `JWT_SECRET` (`PORT` is provided by Render). WebSockets are supported on the free tier |
| Database | MongoDB Atlas | — |

Free-tier Render services sleep when idle — the first request after a while can take ~30 s.

---

## 🗂️ Project structure

```
skillswap/
├── frontend/                 # React app (Create React App)
│   ├── public/
│   └── src/
│       ├── api.js            # axios instance, JWT request interceptor, 401 → login interceptor
│       ├── socket.js         # shared Socket.io client (created after login, closed on logout)
│       ├── App.js            # routes (protected via ProtectedRoute) + ToastProvider
│       ├── App.css           # design tokens + all component styles
│       ├── components/
│       │   ├── Navbar.js · AuthBrand.js · ProtectedRoute.js
│       │   └── ui/           # Modal · Toast · PageState (Loading/Error) · Stars
│       ├── pages/
│       │   ├── Login.js · Register.js · NotFound.js
│       │   ├── Dashboard.js  # stats + smart matches
│       │   ├── Discover.js   # swipe deck (server-built) + match popup
│       │   ├── Browse.js     # search + swap-request dialog
│       │   ├── Swaps.js      # received / sent requests
│       │   ├── Messages.js   # real-time chat, Jitsi session, rating dialog
│       │   └── Profile.js    # profile header, editor, ratings received
│       └── __tests__/        # React Testing Library
├── backend/                  # Express API
│   ├── app.js                # express app (routes, helmet, cors, error handler)
│   ├── server.js             # Mongo connect + HTTP server + Socket.io
│   ├── socket.js             # JWT-authenticated socket rooms, emitToUser()
│   ├── middleware/           # auth (JWT) · validate (express-validator)
│   ├── models/               # User · Like · Pass · SwapRequest · Message · Rating
│   ├── routes/               # auth · users · likes · swaps · messages · ratings
│   ├── tests/                # Jest + Supertest
│   └── .env.example
├── docs/screenshots/
├── LICENSE
└── README.md
```

---

## 🛠️ Tech stack

- **Frontend:** React 19, react-router-dom 7, axios, socket.io-client, plain CSS with custom-property design tokens, Inter typeface, React Testing Library
- **Backend:** Node.js, Express 5, Mongoose 9, Socket.io, jsonwebtoken, bcryptjs, express-validator, helmet, express-rate-limit, Jest + Supertest
- **Infra:** Vercel, Render, MongoDB Atlas, Jitsi Meet (video)

---

## 🔭 Ideas for next steps

Profile photos (S3/Cloudinary) · in-app notifications for new requests and matches · session scheduling with calendar invites · pagination and filters on Browse · refresh tokens.

---

## ## License

© 2026 Naveen Kumar D. All rights reserved.

This code is shared publicly for viewing and evaluation purposes only.
No permission is granted to copy, modify, distribute, or use this code
in any project — commercial or otherwise — without my written consent.
