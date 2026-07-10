# SafeCircle — a private safety network

SafeCircle lets a small group of trusted people (family, roommates, friends) share live
location within a private "circle" and instantly alert each other — plus emergency
contacts by SMS — with a one-tap SOS button.

## Why this project

Built to solve a real problem: staying visible and reachable to people who care about
your safety, without broadcasting your location to the world. It's also a full-stack,
real-time, authenticated application — the kind of project that demonstrates
production-relevant skills end to end.

## Features

**Core**
- Email/password authentication (JWT + bcrypt password hashing)
- Create a private circle and invite others with a unique join code
- Live location sharing on a map, broadcast in real time via Socket.io
- One-tap SOS button that shares your location with your circle instantly
- Emergency contacts who receive an SMS (via Twilio) the moment SOS is pressed

**Planned / good-to-have**
- Location history
- Safe route suggestions
- Automatic low-battery alert to the circle

## Tech stack

| Layer          | Technology                          |
|----------------|--------------------------------------|
| Frontend       | Next.js 14 (App Router) + Tailwind CSS |
| Backend        | Node.js + Express                    |
| Database       | MongoDB + Mongoose                   |
| Real-time      | Socket.io                            |
| Auth           | JWT + bcrypt                         |
| Maps           | Leaflet.js + OpenStreetMap (free, no API key) |
| SMS alerts     | Twilio                               |
| Deployment     | Vercel (frontend) + Railway (backend) |

## Project structure

```
safecircle/
├── frontend/          Next.js app (App Router)
│   ├── app/            pages: landing, login, signup, dashboard, group/[code]
│   ├── components/     Navbar, SOSButton, MapView
│   └── lib/             api.js (REST client), socket.js (Socket.io client)
├── backend/            Express API + Socket.io server
│   ├── models/          User, Group, SosAlert (Mongoose schemas)
│   ├── routes/          auth, groups, sos
│   ├── middleware/      JWT auth guard
│   ├── socket/           real-time location + SOS broadcast logic
│   └── config/          MongoDB connection, Twilio client
└── README.md
```

## Running it locally

You'll need Node.js 18+ installed.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in your real values, see below
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

The app runs on `http://localhost:3000`.

## Required manual setup

These steps can't be automated — you need real accounts and keys for them:

1. **MongoDB Atlas** (free tier is enough)
   - Create an account at mongodb.com/cloud/atlas
   - Create a free (M0) cluster
   - Under Database Access, create a database user + password
   - Under Network Access, allow your IP (or `0.0.0.0/0` for development)
   - Copy the connection string into `backend/.env` as `MONGO_URI`

2. **Twilio** (for SMS alerts — free trial gives some credit)
   - Sign up at twilio.com
   - Get a free trial phone number
   - Copy Account SID, Auth Token, and the phone number into `backend/.env`
   - Note: on a trial account, you can only send SMS to phone numbers you've
     verified in the Twilio console — verify your own number and your test
     emergency contacts' numbers there while testing.

3. **JWT secret**
   - Just a long random string, e.g. run `openssl rand -hex 32` in a terminal
     and paste the result into `JWT_SECRET` in `backend/.env`

No Google Maps key is needed — this project uses Leaflet with free OpenStreetMap tiles.

## Deployment

- **Backend → Railway**: create a new project from this repo's `backend/` folder,
  add the same environment variables from `.env` in Railway's dashboard, deploy.
- **Frontend → Vercel**: import this repo, set the root directory to `frontend/`,
  add `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` pointing at your deployed
  Railway backend URL, deploy.
- After deploying, update `CLIENT_URL` in the Railway backend's env vars to your
  Vercel URL so CORS allows requests from it.
