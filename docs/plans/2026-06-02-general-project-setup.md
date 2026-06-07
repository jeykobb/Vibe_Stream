# VibeStream — General Project Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Set up the VibeStream mono-repo structure, shared environment contracts, Supabase Auth & database schema, inter-system API design, and the Supabase database tables used by the Admin System.

**Architecture:** Three standalone apps (`admin/`, `editor/`, `public-app/`) in one mono-repo. Supabase handles shared auth (JWT tokens are verified independently by each system). Each system has its own database. Systems talk via HTTP REST — Admin → Editor via API key, Editor → Public via API key. No shared code libraries between apps (YAGNI).

**Execute this plan FIRST before any system-specific plan.**

---

## Task 1: Mono-repo Root Setup

**Files:**
- Create: `package.json` (root workspace)
- Create: `.gitignore`
- Create: `README.md`

**Step 1: Root package.json with workspaces**
```json
{
  "name": "vibestream",
  "private": true,
  "workspaces": ["admin", "editor/client", "editor/server", "public-app"],
  "scripts": {
    "dev:admin": "npm run dev --workspace=admin",
    "dev:editor-server": "npm run dev --workspace=editor/server",
    "dev:editor-client": "npm run dev --workspace=editor/client",
    "dev:public": "npm run dev --workspace=public-app"
  }
}
```

**Step 2: `.gitignore`**
```
node_modules/
.env
.env.local
dist/
.next/
build/
*.log
.DS_Store
```

**Step 3: Folder structure**
```
vibestream/
├── admin/              ← Next.js 14, PostgreSQL (Supabase)
├── editor/
│   ├── client/         ← Vite + React
│   └── server/         ← Express + Mongoose (MongoDB)
├── public-app/         ← Remix 2, Firebase Firestore
├── docs/
│   └── plans/          ← All implementation plans live here
├── package.json
└── README.md
```

**Step 4: Commit**
```bash
git init
git add .
git commit -m "chore: initialize vibestream mono-repo structure"
```

---

## Task 2: Supabase Project Setup

**What to do (manual step — browser required):**

1. Go to https://supabase.com and create a new project named `vibestream`
2. Save the following values — you'll need them for all 3 systems:
   - `Project URL` → `SUPABASE_URL`
   - `anon public key` → `SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (server-side only, NEVER in frontend)
   - `JWT Secret` → `SUPABASE_JWT_SECRET` (for Editor server to verify tokens)

3. In Supabase dashboard → Authentication → Settings:
   - Disable email confirmation for development
   - Enable "Custom JWT Claims" if available

**Step 1: Create env files for each system**
```bash
# admin/
cp admin/.env.local.example admin/.env.local

# editor/server/
cp editor/server/.env.example editor/server/.env

# public-app/
cp public-app/.env.example public-app/.env
```

Fill in the Supabase values in each file.

**Step 2: Commit (env files are gitignored, only commit .example files)**
```bash
git add admin/.env.local.example editor/server/.env.example public-app/.env.example
git commit -m "chore: add env example files for all systems"
```

---

## Task 3: Supabase Database Schema (PostgreSQL — Admin System)

Run these SQL statements in Supabase SQL Editor (Dashboard → SQL Editor → New Query).

**Step 1: Create `profiles` table (extends Supabase auth.users)**
```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'editor', 'user')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on user sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Step 2: Create `feeds` table**
```sql
CREATE TABLE public.feeds (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'failed', 'pending')),
  last_synced TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 3: Create `podcasts` table (raw ingested data)**
```sql
CREATE TABLE public.podcasts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  feed_id UUID REFERENCES public.feeds(id) ON DELETE CASCADE,
  title TEXT,
  description TEXT,
  image_url TEXT,
  feed_url TEXT,
  category TEXT,
  status TEXT DEFAULT 'ingested' CHECK (status IN ('ingested', 'synced')),
  ingested_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 4: Create `episodes` table**
```sql
CREATE TABLE public.episodes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  podcast_id UUID REFERENCES public.podcasts(id) ON DELETE CASCADE,
  title TEXT,
  description TEXT,
  audio_url TEXT,
  image_url TEXT,
  duration INTEGER,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 5: Create `ingestion_jobs` table**
```sql
CREATE TABLE public.ingestion_jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  feed_id UUID REFERENCES public.feeds(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'success', 'error', 'pending')),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 6: Enable Row Level Security (RLS)**
```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.podcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingestion_jobs ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY "admin_all" ON public.feeds FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "admin_all" ON public.podcasts FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "admin_all" ON public.ingestion_jobs FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
```

**Step 7: Commit note**
```bash
# No file to commit — SQL ran in Supabase dashboard.
# Document the schema by saving the SQL to:
mkdir -p docs/db
# Paste all SQL above into docs/db/supabase-schema.sql
git add docs/db/supabase-schema.sql
git commit -m "docs: supabase postgresql schema for admin system"
```

---

## Task 4: Create Admin + Editor Seed Users

Run in Supabase SQL Editor after creating users via the Auth dashboard.

**Step 1: In Supabase Dashboard → Authentication → Users → Add User**
- Create: `admin@vibestream.dev` / `Admin1234!`
- Create: `editor@vibestream.dev` / `Editor1234!`

**Step 2: Set roles in profiles table**
```sql
UPDATE public.profiles SET role = 'admin'
  WHERE email = 'admin@vibestream.dev';

UPDATE public.profiles SET role = 'editor'
  WHERE email = 'editor@vibestream.dev';
```

**Step 3: Verify**
```sql
SELECT email, role FROM public.profiles;
```
Expected: 2 rows, one admin and one editor.

**Step 4: Commit**
```bash
git add docs/db/
git commit -m "docs: seed users setup instructions"
```

---

## Task 5: MongoDB Atlas Setup (Editor System)

**Step 1: Create MongoDB Atlas account and free M0 cluster**
- Go to https://cloud.mongodb.com
- Create cluster named `vibestream-editor`
- Create database user: `editor_user` with read/write access
- Whitelist IP: `0.0.0.0/0` (for development)
- Get connection string: `mongodb+srv://editor_user:<password>@vibestream-editor.xxxxx.mongodb.net/vibestream_editor`

**Step 2: Add to `editor/server/.env`**
```
MONGODB_URI=mongodb+srv://editor_user:<password>@...
```

**Step 3: Commit**
```bash
git commit -m "docs: mongodb atlas setup instructions"
```

---

## Task 6: Firebase Firestore Setup (Public System)

**Step 1: Create Firebase project**
- Go to https://console.firebase.google.com
- Create project: `vibestream-public`
- Enable Firestore Database (start in test mode for development)
- Register a Web App and copy the config values

**Step 2: Add to `public-app/.env`**
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_PROJECT_ID=vibestream-public
VITE_FIREBASE_APP_ID=...
```

**Step 3: Firestore security rules (for production)**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**Step 4: Commit**
```bash
git commit -m "docs: firebase firestore setup instructions"
```

---

## Task 7: Inter-System API Contract

Document the API boundaries so each system knows what to expect.

**Step 1: Create `docs/api-contracts.md`**
```markdown
# Inter-System API Contracts

## Admin System → Editor System
The Admin system does NOT call the Editor. 
The Editor polls Admin's public API on demand.

## Editor System exposes to Admin
Nothing — Admin has its own DB.

## Admin System public API (consumed by Editor)
Base URL: http://localhost:3000 (or deployed URL)
Auth: X-API-Key header

GET /api/public/podcasts?page=1
  → Returns raw ingested podcasts (status=ingested)
  → Response: [{ id, title, description, imageUrl, feedUrl, category, ingestedAt }]

## Editor System public API (consumed by Public)
Base URL: http://localhost:4001
Auth: X-API-Key header

GET /api/public/podcasts?featured=true&sort=trending&category=tech&q=search
GET /api/public/podcasts/:id
GET /api/public/podcasts/:id/episodes

## Shared API Key Setup
Each system generates its own API key (use: openssl rand -hex 32)
Store in env vars:
- Admin: INTER_SYSTEM_API_KEY (given to Editor)
- Editor: ADMIN_API_KEY (to call Admin), PUBLIC_SYSTEM_API_KEY (given to Public)
- Public: EDITOR_PUBLIC_API_KEY (to call Editor)
```

**Step 2: Generate API keys**
```bash
# Run once and save the output to your .env files
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Run 3 times — one key per inter-system connection.

**Step 3: Commit**
```bash
git add docs/api-contracts.md
git commit -m "docs: inter-system API contracts and API key setup"
```

---

## Task 8: Shared Supabase Auth Flow Diagram

**Step 1: Create `docs/auth-flow.md`**
```markdown
# Authentication Flow

## Admin System (Next.js)
1. User visits any page → middleware checks Supabase session cookie
2. No session → redirect to /login
3. Login → Supabase signInWithPassword → session cookie set
4. Middleware checks profiles.role === 'admin' → allow or redirect

## Editor System (Vite + Express)
Client:
1. User visits → check Supabase session (localStorage)
2. No session → redirect to /login
3. Login → Supabase signInWithPassword → JWT stored in memory
4. Every API call → Bearer JWT in Authorization header

Server:
1. Receive request → extract Bearer token
2. Verify with SUPABASE_JWT_SECRET → decode user id + role
3. role !== 'editor' && role !== 'admin' → 403

## Public System (Remix)
- No auth required for browsing
- Optional login → Supabase signInWithPassword (browser client)
- Profile features → Firestore user document keyed by Supabase user.id
- Loaders run server-side → API key in env → never exposed to browser
```

**Step 2: Commit**
```bash
git add docs/auth-flow.md
git commit -m "docs: shared auth flow documentation"
```

---

## Task 9: Development Startup Checklist

**Step 1: Create `docs/dev-setup.md`**
```markdown
# Local Development Setup

## Prerequisites
- Node.js 20+
- npm 10+
- Git

## Order to start services
1. `npm run dev:editor-server` → starts Express + MongoDB on :4001
2. `npm run dev:admin` → starts Next.js on :3000
3. `npm run dev:editor-client` → starts Vite on :5173
4. `npm run dev:public` → starts Remix on :5174

## Environment files needed
- admin/.env.local
- editor/server/.env
- editor/client/.env (copy from .env.example)
- public-app/.env

## Seed data
1. Set up Supabase users (admin@vibestream.dev, editor@vibestream.dev)
2. Add a test RSS feed via Admin System → /feeds
3. Trigger ingestion → check /jobs for status
4. In Editor System → review queue should show ingested podcast
5. Approve + publish → visible in Public System home page
```

**Step 2: Commit**
```bash
git add docs/dev-setup.md
git commit -m "docs: local development setup guide"
```

---

## Task 10: Security Audit Checklist

Before final submission, verify all systems against each item.

**Step 1: Create `docs/security-checklist.md`**
```markdown
# Security Checklist

## Authentication & Authorization
- [ ] Admin system: only role=admin can access dashboard routes
- [ ] Editor system: only role=editor or role=admin can call /api/editor/*
- [ ] Public system: browsing is public, profile requires Supabase auth
- [ ] Supabase service_role key never appears in any frontend code

## API & Backend Security
- [ ] All inter-system API calls use X-API-Key header validation
- [ ] Admin /api/public/* rejects requests without valid API key
- [ ] Editor /api/public/* rejects requests without valid API key
- [ ] Editor /api/editor/* rejects requests without valid JWT

## Input Validation
- [ ] Admin: Zod validates all form inputs (feed URL, category)
- [ ] Editor server: Zod validates all PATCH request bodies
- [ ] Public: search query uses encodeURIComponent before API call

## Data Protection
- [ ] No .env or .env.local files committed to git
- [ ] VITE_* vars in frontend contain only public keys (anon, not service_role)
- [ ] EDITOR_PUBLIC_API_KEY only in Remix server env (not VITE_ prefixed)
- [ ] MongoDB connection string not in any frontend code

## Common Vulnerability Protection
- [ ] XSS: All data rendered via React JSX (no dangerouslySetInnerHTML)
- [ ] SQL Injection: Supabase parameterized queries (RLS + .eq() methods)
- [ ] NoSQL Injection: Mongoose schemas with type validation
- [ ] CSRF: Next.js server actions use POST with CSRF protection built-in
- [ ] IDOR: All resource access checks user role before returning data
- [ ] Rate limiting: express-rate-limit on Editor server API routes

## Architecture
- [ ] No direct DB access between systems (all via HTTP APIs)
- [ ] CSP headers set in all three apps
- [ ] CORS configured to only allow known origins
```

**Step 2: Commit**
```bash
git add docs/security-checklist.md
git commit -m "docs: security audit checklist"
```
