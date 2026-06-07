Public User App (VibeStream - Public)

This folder contains a small Svelte + Vite single-page app and a simple Express + SQLite API used as the Public User system for the VibeStream project.

Quick start (from repository root):

1. Open two terminals.

2. Start the API server:

```powershell
cd public_user/api
npm install
node index.js
```

3. Start the frontend:

```powershell
cd public_user/app
npm install
npm run dev
```

The frontend expects the API at `http://localhost:4000/api` by default.

Security & notes:
- This is a minimal scaffold for local development and demonstration.
- Do not deploy this as-is to production. Add proper env, secrets, HTTPS, auth, and hardened DB access.
