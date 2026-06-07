# Editor System Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Build the Editor System — a Vite + React editorial dashboard for reviewing, enriching, and publishing podcasts with an AI highlight clip workflow.

**Architecture:** Standalone Vite + React + TypeScript SPA. Uses MongoDB Atlas as its own database (via a thin Express/Node API backend, also in this folder). Pulls raw podcast data from the Admin System's public API. Exposes published-content endpoints for the Public System. JWT auth with Editor role via Supabase.

**Tech Stack:** Vite 5, React 18, TypeScript, React Router v6, TanStack Query, Axios, Zod, Tailwind CSS, WaveSurfer.js, Supabase Auth, Express.js (backend API), Mongoose (MongoDB), date-fns.

**Framework:** Vite + React — different from Admin (Next.js 14) and Public (Remix).
**Database:** MongoDB Atlas via Mongoose — different from Admin (PostgreSQL) and Public (Firebase Firestore).

> **Note:** This system has two parts: `editor/client/` (Vite React frontend) and `editor/server/` (Express API + Mongoose). Both live inside `editor/`.

---

## Task 1: Project Scaffold — Server (Express + Mongoose)

**Files:**
- Create: `editor/server/package.json`
- Create: `editor/server/src/index.ts`
- Create: `editor/server/.env.example`

**Step 1: Init Express server**
```bash
mkdir editor/server && cd editor/server
npm init -y
npm install express mongoose zod cors helmet express-rate-limit jsonwebtoken dotenv
npm install -D typescript @types/express @types/node @types/jsonwebtoken ts-node-dev
npx tsc --init
```

**Step 2: `.env.example`**
```
PORT=4001
MONGODB_URI=
SUPABASE_JWT_SECRET=
ADMIN_API_URL=http://localhost:3000
INTER_SYSTEM_API_KEY=
PUBLIC_SYSTEM_API_KEY=
```

**Step 3: Entry point**
```ts
// editor/server/src/index.ts
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { podcastsRouter } from './routes/podcasts'
import { episodesRouter } from './routes/episodes'
import { collectionsRouter } from './routes/collections'
import { highlightsRouter } from './routes/highlights'
import { statsRouter } from './routes/stats'
import { publicRouter } from './routes/public'

dotenv.config()

const app = express()
app.use(helmet())
app.use(cors({ origin: [process.env.CLIENT_URL ?? 'http://localhost:5173'] }))
app.use(express.json())

// Routes
app.use('/api/editor', podcastsRouter)
app.use('/api/editor', episodesRouter)
app.use('/api/editor', collectionsRouter)
app.use('/api/editor', highlightsRouter)
app.use('/api/editor', statsRouter)
app.use('/api/public', publicRouter)  // consumed by Public System

mongoose.connect(process.env.MONGODB_URI!).then(() => {
  console.log('MongoDB connected')
  app.listen(process.env.PORT ?? 4001, () => console.log(`Editor API running on :${process.env.PORT ?? 4001}`))
})
```

**Step 4: Add `ts-node-dev` script to `package.json`**
```json
"scripts": {
  "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js"
}
```

**Step 5: Commit**
```bash
git add editor/server/
git commit -m "chore: scaffold editor server express+mongoose"
```

---

## Task 2: MongoDB Models

**Files:**
- Create: `editor/server/src/models/Podcast.ts`
- Create: `editor/server/src/models/Episode.ts`
- Create: `editor/server/src/models/Collection.ts`
- Create: `editor/server/src/models/Highlight.ts`

**Step 1: Podcast model**
```ts
// editor/server/src/models/Podcast.ts
import mongoose from 'mongoose'

const PodcastSchema = new mongoose.Schema({
  adminId: { type: String, required: true, unique: true }, // ID from Admin System
  title: String,
  description: String,
  imageUrl: String,
  feedUrl: String,
  category: String,
  tags: [String],
  summary: String,
  featured: { type: Boolean, default: false },
  collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null },
  status: { type: String, enum: ['pending', 'in_review', 'approved', 'rejected', 'published'], default: 'pending' },
  rating: { type: Number, default: 0 },
}, { timestamps: true })

export const Podcast = mongoose.model('Podcast', PodcastSchema)
```

**Step 2: Episode model**
```ts
// editor/server/src/models/Episode.ts
const EpisodeSchema = new mongoose.Schema({
  podcastId: { type: mongoose.Schema.Types.ObjectId, ref: 'Podcast', required: true },
  adminEpisodeId: String,
  title: String,
  description: String,
  audioUrl: String,
  imageUrl: String,
  duration: Number,
  published: { type: Boolean, default: true },
  publishedAt: Date,
}, { timestamps: true })

export const Episode = mongoose.model('Episode', EpisodeSchema)
```

**Step 3: Collection model**
```ts
// editor/server/src/models/Collection.ts
const CollectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  podcastIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Podcast' }],
}, { timestamps: true })

export const Collection = mongoose.model('Collection', CollectionSchema)
```

**Step 4: Highlight model**
```ts
// editor/server/src/models/Highlight.ts
const HighlightSchema = new mongoose.Schema({
  episodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode', required: true },
  audioUrl: String,
  startSec: Number,
  endSec: Number,
  description: String,
  tags: [String],
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
}, { timestamps: true })

export const Highlight = mongoose.model('Highlight', HighlightSchema)
```

**Step 5: Commit**
```bash
git commit -m "feat(editor-server): mongoose models for podcast, episode, collection, highlight"
```

---

## Task 3: Auth Middleware (JWT from Supabase)

**Files:**
- Create: `editor/server/src/middleware/auth.ts`
- Create: `editor/server/src/middleware/apiKey.ts`

**Step 1: JWT verification middleware**
```ts
// editor/server/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  user?: { id: string; role: string }
}

export function requireEditor(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token' })

  try {
    const payload = jwt.verify(token, process.env.SUPABASE_JWT_SECRET!) as any
    const role = payload.user_metadata?.role ?? payload.app_metadata?.role
    if (role !== 'editor' && role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' })
    }
    req.user = { id: payload.sub, role }
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}
```

**Step 2: API key middleware (for Public System access)**
```ts
// editor/server/src/middleware/apiKey.ts
import { Request, Response, NextFunction } from 'express'

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers['x-api-key']
  if (key !== process.env.PUBLIC_SYSTEM_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}
```

**Step 3: Commit**
```bash
git commit -m "feat(editor-server): JWT auth middleware + API key middleware"
```

---

## Task 4: Podcast Routes

**Files:**
- Create: `editor/server/src/routes/podcasts.ts`

**Step 1: CRUD routes for podcast review**
```ts
// editor/server/src/routes/podcasts.ts
import { Router } from 'express'
import { Podcast } from '../models/Podcast'
import { requireEditor } from '../middleware/auth'
import { z } from 'zod'

export const podcastsRouter = Router()
podcastsRouter.use(requireEditor)

// GET /api/editor/queue
podcastsRouter.get('/queue', async (req, res) => {
  const { status = 'pending' } = req.query
  const filter = status === 'all' ? {} : { status }
  const podcasts = await Podcast.find(filter).sort({ createdAt: -1 }).limit(50)
  res.json(podcasts)
})

// GET /api/editor/podcasts/:id
podcastsRouter.get('/podcasts/:id', async (req, res) => {
  const podcast = await Podcast.findById(req.params.id)
  if (!podcast) return res.status(404).json({ error: 'Not found' })
  res.json(podcast)
})

// PATCH /api/editor/podcasts/:id
const updateSchema = z.object({
  tags: z.array(z.string()).optional(),
  summary: z.string().optional(),
  featured: z.boolean().optional(),
  collectionId: z.string().nullable().optional(),
  status: z.enum(['pending','in_review','approved','rejected','published']).optional(),
})

podcastsRouter.patch('/podcasts/:id', async (req, res) => {
  const result = updateSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.issues })
  const podcast = await Podcast.findByIdAndUpdate(req.params.id, result.data, { new: true })
  if (!podcast) return res.status(404).json({ error: 'Not found' })
  res.json(podcast)
})

// GET /api/editor/stats
podcastsRouter.get('/stats', async (_req, res) => {
  const [pending, drafts, published] = await Promise.all([
    Podcast.countDocuments({ status: 'pending' }),
    Podcast.countDocuments({ status: 'in_review' }),
    Podcast.countDocuments({ status: 'published' }),
  ])
  res.json({ pendingReviews: pending, drafts, published })
})
```

**Step 2: Commit**
```bash
git commit -m "feat(editor-server): podcast queue and edit routes"
```

---

## Task 5: Collections, Episodes, Highlights Routes

**Files:**
- Create: `editor/server/src/routes/collections.ts`
- Create: `editor/server/src/routes/episodes.ts`
- Create: `editor/server/src/routes/highlights.ts`

**Step 1: Collections CRUD**
```ts
// editor/server/src/routes/collections.ts
collectionsRouter.get('/collections', async (_req, res) => {
  res.json(await Collection.find().sort({ createdAt: -1 }))
})
collectionsRouter.post('/collections', async (req, res) => {
  const { name, description } = req.body
  const col = await Collection.create({ name, description })
  res.status(201).json(col)
})
collectionsRouter.patch('/collections/:id', async (req, res) => {
  const col = await Collection.findByIdAndUpdate(req.params.id, req.body, { new: true })
  res.json(col)
})
collectionsRouter.delete('/collections/:id', async (req, res) => {
  await Collection.findByIdAndDelete(req.params.id)
  res.status(204).end()
})
```

**Step 2: Episodes publish/hide toggle**
```ts
// editor/server/src/routes/episodes.ts
episodesRouter.get('/episodes', async (req, res) => {
  const { podcastId } = req.query
  const filter = podcastId ? { podcastId } : {}
  res.json(await Episode.find(filter).sort({ publishedAt: -1 }))
})
episodesRouter.patch('/episodes/:id', async (req, res) => {
  const { published } = req.body
  const ep = await Episode.findByIdAndUpdate(req.params.id, { published }, { new: true })
  res.json(ep)
})
```

**Step 3: Highlights review route**
```ts
// editor/server/src/routes/highlights.ts
highlightsRouter.get('/highlights', async (req, res) => {
  const { episodeId } = req.query
  const filter = episodeId ? { episodeId } : {}
  res.json(await Highlight.find(filter).sort({ createdAt: -1 }))
})
highlightsRouter.patch('/highlights/:id', async (req, res) => {
  const { status, startSec, endSec, description, tags } = req.body
  const h = await Highlight.findByIdAndUpdate(req.params.id,
    { status, startSec, endSec, description, tags }, { new: true })
  res.json(h)
})
```

**Step 4: Commit**
```bash
git commit -m "feat(editor-server): collections, episodes, highlights routes"
```

---

## Task 6: Public API Routes (for Public System)

**Files:**
- Create: `editor/server/src/routes/public.ts`

**Step 1: Public endpoints — no editor auth, API key only**
```ts
// editor/server/src/routes/public.ts
import { requireApiKey } from '../middleware/apiKey'

publicRouter.use(requireApiKey)

publicRouter.get('/podcasts', async (req, res) => {
  const { featured, sort, category, q } = req.query
  const filter: any = { status: 'published' }
  if (featured === 'true') filter.featured = true
  if (category) filter.category = category
  if (q) filter.title = { $regex: q, $options: 'i' }
  const sortOpt = sort === 'trending' ? { rating: -1 } : { createdAt: -1 }
  const podcasts = await Podcast.find(filter).sort(sortOpt).limit(40)
  res.json(podcasts)
})

publicRouter.get('/podcasts/:id', async (req, res) => {
  const podcast = await Podcast.findById(req.params.id)
  if (!podcast || podcast.status !== 'published') return res.status(404).json({ error: 'Not found' })
  res.json(podcast)
})

publicRouter.get('/podcasts/:id/episodes', async (req, res) => {
  const episodes = await Episode.find({ podcastId: req.params.id, published: true })
    .sort({ publishedAt: -1 })
  res.json(episodes)
})
```

**Step 2: Commit**
```bash
git commit -m "feat(editor-server): public API routes for Public System"
```

---

## Task 7: Project Scaffold — Client (Vite + React)

**Files:**
- Create: `editor/client/` (Vite project root)

**Step 1: Scaffold Vite React client**
```bash
cd editor/client
npm create vite@latest . -- --template react-ts
npm install
npm install @tanstack/react-query axios zod react-router-dom date-fns wavesurfer.js
npm install @supabase/supabase-js
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Step 2: `.env.example`**
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_EDITOR_API_URL=http://localhost:4001
```

**Step 3: Run**
```bash
npm run dev
```
Expected: Vite at http://localhost:5173

**Step 4: Commit**
```bash
git commit -m "chore: scaffold editor client vite+react"
```

---

## Task 8: Client Auth + API Client

**Files:**
- Create: `editor/client/src/lib/supabase.ts`
- Create: `editor/client/src/lib/apiClient.ts`
- Create: `editor/client/src/hooks/useAuth.ts`
- Create: `editor/client/src/components/ProtectedRoute.tsx`
- Create: `editor/client/src/pages/LoginPage.tsx`

**Step 1: Supabase client**
```ts
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

**Step 2: Axios client injects Bearer token**
```ts
import axios from 'axios'
import { supabase } from './supabase'

export const apiClient = axios.create({ baseURL: import.meta.env.VITE_EDITOR_API_URL })

apiClient.interceptors.request.use(async config => {
  const { data } = await supabase.auth.getSession()
  if (data.session?.access_token) {
    config.headers.Authorization = `Bearer ${data.session.access_token}`
  }
  return config
})

apiClient.interceptors.response.use(r => r, async err => {
  if (err.response?.status === 401) {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }
  return Promise.reject(err)
})
```

**Step 3: ProtectedRoute checks editor role**
```tsx
export function ProtectedRoute() {
  const { user, role, loading } = useAuth()
  if (loading) return <div>Loading...</div>
  if (!user || (role !== 'editor' && role !== 'admin')) return <Navigate to="/login" replace />
  return <Outlet />
}
```

**Step 4: Commit**
```bash
git commit -m "feat(editor-client): auth, api client with JWT interceptor, protected route"
```

---

## Task 9: App Shell + All Pages (Client)

**Files:**
- Create: `editor/client/src/App.tsx`
- Create: `editor/client/src/components/Sidebar.tsx`
- Create: `editor/client/src/pages/` (all pages)

**Step 1: Routing**
```tsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route element={<ProtectedRoute />}>
    <Route element={<Layout />}>
      <Route path="/" element={<EditorialDashboard />} />
      <Route path="/queue" element={<PodcastQueue />} />
      <Route path="/queue/:id" element={<PodcastEditor />} />
      <Route path="/collections" element={<CollectionsManager />} />
      <Route path="/episodes" element={<EpisodeManagement />} />
      <Route path="/published" element={<PublishedBrowser />} />
      <Route path="/highlights" element={<HighlightsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Route>
  </Route>
</Routes>
```

**Step 2: Implement each page using `apiClient` hooks**
- `EditorialDashboard` — GET `/api/editor/stats`
- `PodcastQueue` — GET `/api/editor/queue`
- `PodcastEditor` — GET/PATCH `/api/editor/podcasts/:id`
- `CollectionsManager` — GET/POST/PATCH/DELETE `/api/editor/collections`
- `EpisodeManagement` — GET/PATCH `/api/editor/episodes`
- `PublishedBrowser` — GET `/api/editor/queue?status=published`
- `HighlightsPage` — GET/PATCH `/api/editor/highlights` + WaveSurfer.js waveform
- `SettingsPage` — categories, notifications (localStorage)

**Step 3: Commit**
```bash
git commit -m "feat(editor-client): all pages implemented"
```

---

## Task 10: AI Highlight Clip Editor (WaveSurfer.js)

**Files:**
- Create: `editor/client/src/components/HighlightClipEditor.tsx`

**Step 1: WaveSurfer waveform with trim controls**
```tsx
import WaveSurfer from 'wavesurfer.js'
import { useEffect, useRef, useState } from 'react'

export function HighlightClipEditor({ highlight, onReview }: {
  highlight: Highlight
  onReview: (id: string, data: { status: 'accepted'|'rejected'; startSec?: number; endSec?: number; description?: string; tags?: string[] }) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<WaveSurfer | null>(null)
  const [start, setStart] = useState(highlight.startSec)
  const [end, setEnd] = useState(highlight.endSec)
  const [desc, setDesc] = useState(highlight.description ?? '')
  const [tags, setTags] = useState(highlight.tags.join(', '))

  useEffect(() => {
    if (!containerRef.current) return
    wsRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#6366f1',
      progressColor: '#4f46e5',
      url: highlight.audioUrl,
    })
    return () => wsRef.current?.destroy()
  }, [highlight.audioUrl])

  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-3">
      <div ref={containerRef} className="rounded overflow-hidden" />
      <div className="flex gap-4">
        <label className="flex flex-col text-sm text-gray-400">
          Start (s)<input type="number" value={start} onChange={e => setStart(+e.target.value)}
            className="mt-1 bg-gray-700 text-white px-2 py-1 rounded w-24" />
        </label>
        <label className="flex flex-col text-sm text-gray-400">
          End (s)<input type="number" value={end} onChange={e => setEnd(+e.target.value)}
            className="mt-1 bg-gray-700 text-white px-2 py-1 rounded w-24" />
        </label>
      </div>
      <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Tags (comma separated)"
        className="w-full bg-gray-700 text-white px-3 py-2 rounded" />
      <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description"
        className="w-full bg-gray-700 text-white px-3 py-2 rounded" rows={2} />
      <div className="flex gap-3">
        <button onClick={() => onReview(highlight.id, { status: 'accepted', startSec: start, endSec: end, description: desc, tags: tags.split(',').map(t => t.trim()) })}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">Accept</button>
        <button onClick={() => onReview(highlight.id, { status: 'rejected' })}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">Reject</button>
      </div>
    </div>
  )
}
```

**Step 2: Commit**
```bash
git commit -m "feat(editor-client): AI highlight clip editor with WaveSurfer.js"
```

---

## Task 11: Build Verification

**Step 1:** Build server
```bash
cd editor/server && npm run build
```
Expected: `dist/` folder, no TypeScript errors.

**Step 2:** Build client
```bash
cd editor/client && npm run build
```
Expected: `dist/` folder, no TypeScript errors.

**Step 3: Commit**
```bash
git commit -m "chore(editor): build verification passed"
```
