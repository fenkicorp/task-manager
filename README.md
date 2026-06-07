# Task Manager

A multi-device task manager: React frontend, Express + PostgreSQL backend, JWT-based login.
Because auth and data live on a server you deploy to the cloud, you can log in with the same
account from your phone, laptop, or any browser and see the same tasks everywhere.

## Project layout

- `server/` — Express API (auth, tasks) backed by PostgreSQL
- `client/` — React SPA (Vite) that talks to the API

## Run it locally

### 1. Database

You need a PostgreSQL database. Easiest options:
- Install Postgres locally and `createdb taskmanager`
- Or use a free hosted instance (e.g. Render, Neon, Supabase) and copy its connection string

### 2. Server

```
cd server
copy .env.example .env      # then edit DATABASE_URL and JWT_SECRET
npm install
npm run dev
```

The server creates its tables automatically on startup (see `src/db/schema.sql`) and listens on
`http://localhost:4000`.

### 3. Client

```
cd client
copy .env.example .env      # VITE_API_BASE_URL=http://localhost:4000/api
npm install
npm run dev
```

Open `http://localhost:5173`, sign up, and start adding tasks.

## Deploying to Render (so you can log in from any device)

1. Push this project to a GitHub repo.
2. **Database**: In Render, create a new PostgreSQL instance. Copy its "Internal Database URL".
3. **Backend (Web Service)**:
   - New Web Service → connect your repo → root directory `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables:
     - `DATABASE_URL` = the Postgres connection string from step 2
     - `JWT_SECRET` = a long random string
     - `CLIENT_ORIGIN` = the URL of your deployed frontend (set after step 4, then redeploy)
4. **Frontend (Static Site)**:
   - New Static Site → connect your repo → root directory `client`
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Environment variable: `VITE_API_BASE_URL` = `https://<your-backend-service>.onrender.com/api`
5. Redeploy the backend with `CLIENT_ORIGIN` pointing at your frontend's URL so CORS allows it.

Once deployed, visit your frontend's URL from any device, sign in with the same account, and your
tasks will be available everywhere — the data lives in the shared Postgres database, not on any
one device.

## How multi-device login works

- Passwords are hashed with bcrypt and never stored in plain text.
- On login/registration the server issues a JWT (30-day expiry) that the browser stores in
  `localStorage` and sends with every API request.
- Each device authenticates independently against the same server and database, so signing in
  from a new device just requires your email and password — no syncing or pairing needed.
