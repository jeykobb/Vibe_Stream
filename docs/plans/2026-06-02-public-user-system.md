# Public User System Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Build the Public User System — a Remix consumer-facing web app for discovering, browsing, and streaming podcasts with a persistent audio player and optional user profiles.

**Architecture:** Standalone Remix (Vite-based) SPA/SSR hybrid. Uses Firebase Firestore as its own database (user profiles, listening history, saved items, ratings). Consumes the Editor System's public REST API for podcast and episode data. Auth is optional — public browsing works without login; profile features require Supabase Auth (public "user" role). Persistent mini-player lives in the root layout and survives navigation.

**Tech Stack:** Remix 2 (Vite), React 18, TypeScript, Tailwind CSS, Howler.js (audio), Firebase 10 (Firestore), Supabase Auth (optional user login), Zod, date-fns.

**Framework:** Remix 2 — different from Admin (Next.js 14) and Editor (Vite + React).
**Database:** Firebase Firestore — different from Admin (PostgreSQL) and Editor (MongoDB).

---

## Task 1: Project Scaffold

**Files:**
- Create: `public-app/` (Remix project root)
- Create: `public-app/.env.example`

**Step 1: Scaffold Remix project**
```bash
cd public-app
npx create-remix@latest . --template remix-run/remix/templates/vite --no-git --no-install
npm install
```
Expected: Remix 2 project with Vite scaffolded.

**Step 2: Install dependencies**
```bash
npm install howler firebase @supabase/supabase-js zod date-fns
npm install -D @types/howler tailwindcss autoprefixer postcss
npx tailwindcss init -p
```

**Step 3: Configure Tailwind — add to `app/tailwind.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
Import in `app/root.tsx`:
```tsx
import './tailwind.css'
```

**Step 4: `.env.example`**
```
VITE_EDITOR_API_URL=http://localhost:4001
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
EDITOR_PUBLIC_API_KEY=   # server-side only, NOT exposed to browser
```

**Step 5: Run dev**
```bash
npm run dev
```
Expected: Remix at http://localhost:5173

**Step 6: Commit**
```bash
git add public-app/
git commit -m "chore: scaffold public system remix project"
```

---

## Task 2: Firebase + Supabase Client Setup

**Files:**
- Create: `public-app/app/lib/firebase.client.ts`
- Create: `public-app/app/lib/supabase.client.ts`

**Step 1: Firebase client (browser only — `.client.ts` naming prevents SSR import)**
```ts
// public-app/app/lib/firebase.client.ts
import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const db = getFirestore(app)
```

**Step 2: Supabase browser client**
```ts
// public-app/app/lib/supabase.client.ts
import { createBrowserClient } from '@supabase/ssr'

export const supabase = createBrowserClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

**Step 3: Commit**
```bash
git commit -m "feat(public): firebase and supabase client setup"
```

---

## Task 3: Audio Player State (Global Context)

**Files:**
- Create: `public-app/app/context/PlayerContext.tsx`

The mini-player must survive route navigations. In Remix, persistent state goes in the root layout via React Context.

**Step 1: PlayerContext with Howler.js**
```tsx
// public-app/app/context/PlayerContext.tsx
import { createContext, useContext, useRef, useState, useCallback } from 'react'

declare global { interface Window { Howl: any; Howler: any } }

export type Track = {
  id: string
  title: string
  podcastTitle: string
  audioUrl: string
  imageUrl: string
  duration: number
}

type PlayerState = {
  track: Track | null
  playing: boolean
  currentTime: number
  duration: number
  play: (track: Track) => void
  pause: () => void
  resume: () => void
  seek: (seconds: number) => void
}

const PlayerContext = createContext<PlayerState | null>(null)

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [track, setTrack] = useState<Track | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const howlRef = useRef<any>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = () => { if (timerRef.current) clearInterval(timerRef.current) }

  const play = useCallback(async (newTrack: Track) => {
    howlRef.current?.unload()
    clearTimer()
    // Dynamic import to avoid SSR issues
    const { Howl } = await import('howler')
    const howl = new Howl({
      src: [newTrack.audioUrl],
      html5: true,
      onload: () => setDuration(howl.duration()),
      onend: () => { setPlaying(false); clearTimer() },
    })
    howlRef.current = howl
    howl.play()
    setTrack(newTrack)
    setPlaying(true)
    setCurrentTime(0)
    timerRef.current = setInterval(() => setCurrentTime(howl.seek() as number), 500)
  }, [])

  const pause = useCallback(() => {
    howlRef.current?.pause(); setPlaying(false); clearTimer()
  }, [])

  const resume = useCallback(() => {
    howlRef.current?.play(); setPlaying(true)
    timerRef.current = setInterval(() => setCurrentTime(howlRef.current?.seek() as number), 500)
  }, [])

  const seek = useCallback((seconds: number) => {
    howlRef.current?.seek(seconds); setCurrentTime(seconds)
  }, [])

  return (
    <PlayerContext.Provider value={{ track, playing, currentTime, duration, play, pause, resume, seek }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be inside PlayerProvider')
  return ctx
}
```

**Step 2: Commit**
```bash
git commit -m "feat(public): global audio player context with Howler.js"
```

---

## Task 4: Root Layout + MiniPlayer

**Files:**
- Modify: `public-app/app/root.tsx`
- Create: `public-app/app/components/MiniPlayer.tsx`
- Create: `public-app/app/components/Navbar.tsx`

**Step 1: root.tsx — wrap app in PlayerProvider**
```tsx
// public-app/app/root.tsx
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from '@remix-run/react'
import { PlayerProvider } from './context/PlayerContext'
import { Navbar } from './components/Navbar'
import { MiniPlayer } from './components/MiniPlayer'
import './tailwind.css'

export default function App() {
  return (
    <html lang="en" className="dark">
      <head><Meta /><Links /></head>
      <body className="bg-gray-950 text-white min-h-screen">
        <PlayerProvider>
          <Navbar />
          <main className="pb-28">
            <Outlet />
          </main>
          <MiniPlayer />
        </PlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
```

**Step 2: MiniPlayer — pinned to bottom**
```tsx
// public-app/app/components/MiniPlayer.tsx
import { usePlayer } from '../context/PlayerContext'

function fmt(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${Math.floor(s % 60).toString().padStart(2,'0')}`
}

export function MiniPlayer() {
  const { track, playing, currentTime, duration, pause, resume, seek } = usePlayer()
  if (!track) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 border-t border-gray-800 px-4 py-3 flex items-center gap-4">
      <img src={track.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-white truncate">{track.title}</p>
        <p className="text-xs text-gray-400 truncate">{track.podcastTitle}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-500 w-8 shrink-0">{fmt(currentTime)}</span>
          <input type="range" min={0} max={duration || 1} value={currentTime}
            onChange={e => seek(Number(e.target.value))}
            className="flex-1 h-1 accent-indigo-500 cursor-pointer" />
          <span className="text-xs text-gray-500 w-8 shrink-0 text-right">{fmt(duration)}</span>
        </div>
      </div>
      <button onClick={playing ? pause : resume}
        className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center text-lg transition"
        aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? '⏸' : '▶'}
      </button>
    </div>
  )
}
```

**Step 3: Navbar with search**
```tsx
// public-app/app/components/Navbar.tsx
import { Form, Link, useNavigate } from '@remix-run/react'
import { usePlayer } from '../context/PlayerContext'

export function Navbar() {
  return (
    <nav className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-gray-800 px-6 py-3 flex items-center gap-6">
      <Link to="/" className="text-xl font-bold text-white">VibeStream</Link>
      <Form method="get" action="/search" className="flex-1 max-w-md">
        <input name="q" placeholder="Search podcasts..."
          className="w-full px-4 py-2 rounded-full bg-gray-800 text-white text-sm border border-gray-700 focus:border-indigo-500 outline-none" />
      </Form>
      <Link to="/browse" className="text-sm text-gray-400 hover:text-white">Browse</Link>
      <Link to="/profile" className="text-sm text-gray-400 hover:text-white">Profile</Link>
    </nav>
  )
}
```

**Step 4: Commit**
```bash
git commit -m "feat(public): root layout, navbar, persistent mini-player"
```

---

## Task 5: Loader Utility (Server-side API Calls)

**Files:**
- Create: `public-app/app/lib/editorApi.server.ts`

In Remix, data fetching happens in `loader` functions on the server. The Editor API key stays server-side.

```ts
// public-app/app/lib/editorApi.server.ts
const BASE = process.env.VITE_EDITOR_API_URL ?? 'http://localhost:4001'
const KEY = process.env.EDITOR_PUBLIC_API_KEY ?? ''

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'X-API-Key': KEY },
  })
  if (!res.ok) throw new Response('API error', { status: res.status })
  return res.json() as Promise<T>
}

export type Podcast = {
  _id: string
  title: string
  description: string
  imageUrl: string
  category: string
  featured: boolean
  episodeCount: number
  rating: number
}

export type Episode = {
  _id: string
  podcastId: string
  title: string
  description: string
  audioUrl: string
  imageUrl: string
  duration: number
  publishedAt: string
}

export const editorApi = {
  getFeatured: () => apiFetch<Podcast[]>('/api/public/podcasts?featured=true'),
  getTrending: () => apiFetch<Podcast[]>('/api/public/podcasts?sort=trending'),
  getByCategory: (cat: string) => apiFetch<Podcast[]>(`/api/public/podcasts?category=${cat}`),
  search: (q: string) => apiFetch<Podcast[]>(`/api/public/podcasts?q=${encodeURIComponent(q)}`),
  getPodcast: (id: string) => apiFetch<Podcast>(`/api/public/podcasts/${id}`),
  getEpisodes: (id: string) => apiFetch<Episode[]>(`/api/public/podcasts/${id}/episodes`),
}
```

**Step 2: Commit**
```bash
git commit -m "feat(public): server-side editor API client for Remix loaders"
```

---

## Task 6: Home / Discover Page

**Files:**
- Create: `public-app/app/routes/_index.tsx`
- Create: `public-app/app/components/PodcastCard.tsx`
- Create: `public-app/app/components/HeroSection.tsx`

**Step 1: Loader fetches featured + trending server-side**
```tsx
// public-app/app/routes/_index.tsx
import { json, type LoaderFunctionArgs } from '@remix-run/node'
import { useLoaderData, Link } from '@remix-run/react'
import { editorApi } from '../lib/editorApi.server'
import { PodcastCard } from '../components/PodcastCard'
import { HeroSection } from '../components/HeroSection'

export async function loader() {
  const [featured, trending] = await Promise.all([
    editorApi.getFeatured(),
    editorApi.getTrending(),
  ])
  return json({ featured, trending })
}

const CATEGORIES = ['Tech', 'Business', 'Health', 'News', 'Comedy', 'Education']

export default function IndexPage() {
  const { featured, trending } = useLoaderData<typeof loader>()
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
      {featured[0] && <HeroSection podcast={featured[0]} />}
      <section>
        <h2 className="text-xl font-bold mb-4">Featured</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {featured.slice(1).map(p => <PodcastCard key={p._id} podcast={p} />)}
        </div>
      </section>
      <section>
        <h2 className="text-xl font-bold mb-4">Trending</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {trending.map(p => <PodcastCard key={p._id} podcast={p} />)}
        </div>
      </section>
      <section>
        <h2 className="text-xl font-bold mb-4">Browse by Category</h2>
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map(c => (
            <Link key={c} to={`/category/${c.toLowerCase()}`}
              className="px-5 py-2 rounded-full bg-gray-800 hover:bg-indigo-600 transition text-sm font-medium">
              {c}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
```

**Step 2: PodcastCard component**
```tsx
// public-app/app/components/PodcastCard.tsx
import { Link } from '@remix-run/react'
import type { Podcast } from '../lib/editorApi.server'

export function PodcastCard({ podcast }: { podcast: Podcast }) {
  return (
    <Link to={`/podcast/${podcast._id}`}
      className="group block rounded-xl overflow-hidden bg-gray-900 hover:ring-2 ring-indigo-500 transition">
      <img src={podcast.imageUrl} alt={podcast.title}
        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300" />
      <div className="p-3">
        <p className="font-semibold text-sm text-white truncate">{podcast.title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{podcast.category}</p>
        <p className="text-xs text-yellow-400 mt-1">★ {podcast.rating.toFixed(1)}</p>
      </div>
    </Link>
  )
}
```

**Step 3: HeroSection**
```tsx
// public-app/app/components/HeroSection.tsx
import { Link } from '@remix-run/react'
import type { Podcast } from '../lib/editorApi.server'

export function HeroSection({ podcast }: { podcast: Podcast }) {
  return (
    <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden flex items-end p-6 md:p-10">
      <img src={podcast.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <div className="relative z-10">
        <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">Featured</span>
        <h1 className="text-3xl md:text-4xl font-bold text-white mt-1">{podcast.title}</h1>
        <p className="text-gray-300 text-sm mt-2 max-w-lg line-clamp-2">{podcast.description}</p>
        <Link to={`/podcast/${podcast._id}`}
          className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition">
          Listen Now
        </Link>
      </div>
    </div>
  )
}
```

**Step 4: Commit**
```bash
git commit -m "feat(public): home/discover page with hero, featured, trending, categories"
```

---

## Task 7: Podcast Detail Page

**Files:**
- Create: `public-app/app/routes/podcast.$id.tsx`
- Create: `public-app/app/components/EpisodeList.tsx`

**Step 1: Loader — parallel fetch podcast + episodes**
```tsx
// public-app/app/routes/podcast.$id.tsx
import { json } from '@remix-run/node'
import { useLoaderData } from '@remix-run/react'
import { editorApi } from '../lib/editorApi.server'
import { EpisodeList } from '../components/EpisodeList'

export async function loader({ params }: { params: { id: string } }) {
  const [podcast, episodes] = await Promise.all([
    editorApi.getPodcast(params.id),
    editorApi.getEpisodes(params.id),
  ])
  return json({ podcast, episodes })
}

export default function PodcastDetailPage() {
  const { podcast, episodes } = useLoaderData<typeof loader>()
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row gap-6 mb-10">
        <img src={podcast.imageUrl} alt={podcast.title}
          className="w-full sm:w-48 h-48 rounded-2xl object-cover shrink-0" />
        <div>
          <span className="text-xs text-indigo-400 uppercase tracking-widest">{podcast.category}</span>
          <h1 className="text-3xl font-bold text-white mt-1">{podcast.title}</h1>
          <p className="text-gray-400 text-sm mt-2">{podcast.description}</p>
          <p className="text-yellow-400 text-sm mt-3">★ {podcast.rating.toFixed(1)} · {podcast.episodeCount} episodes</p>
        </div>
      </div>
      <h2 className="text-xl font-bold mb-4">Episodes</h2>
      <EpisodeList episodes={episodes} podcast={podcast} />
    </div>
  )
}
```

**Step 2: EpisodeList with play button**
```tsx
// public-app/app/components/EpisodeList.tsx
import { usePlayer } from '../context/PlayerContext'
import type { Podcast, Episode } from '../lib/editorApi.server'

export function EpisodeList({ episodes, podcast }: { episodes: Episode[]; podcast: Podcast }) {
  const { play, pause, resume, track, playing } = usePlayer()
  return (
    <ul className="space-y-3">
      {episodes.map(ep => {
        const isActive = track?.id === ep._id
        return (
          <li key={ep._id} className="flex items-center gap-4 p-4 rounded-xl bg-gray-900 hover:bg-gray-800 transition">
            <button
              onClick={() => {
                if (isActive) playing ? pause() : resume()
                else play({ id: ep._id, title: ep.title, podcastTitle: podcast.title,
                  audioUrl: ep.audioUrl, imageUrl: ep.imageUrl ?? podcast.imageUrl, duration: ep.duration })
              }}
              className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center text-white shrink-0 transition"
              aria-label={isActive && playing ? 'Pause' : 'Play'}>
              {isActive && playing ? '⏸' : '▶'}
            </button>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-white truncate">{ep.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{new Date(ep.publishedAt).toLocaleDateString()}</p>
            </div>
            <span className="text-xs text-gray-500 shrink-0">{Math.floor(ep.duration / 60)}m</span>
          </li>
        )
      })}
    </ul>
  )
}
```

**Step 3: Commit**
```bash
git commit -m "feat(public): podcast detail page with episodes and playback"
```

---

## Task 8: Search + Category Pages

**Files:**
- Create: `public-app/app/routes/search.tsx`
- Create: `public-app/app/routes/category.$slug.tsx`

**Step 1: Search route — loader reads `?q` param**
```tsx
// public-app/app/routes/search.tsx
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url)
  const q = url.searchParams.get('q') ?? ''
  const results = q.length > 1 ? await editorApi.search(q) : []
  return json({ results, q })
}

export default function SearchPage() {
  const { results, q } = useLoaderData<typeof loader>()
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{q ? `Results for "${q}"` : 'Search Podcasts'}</h1>
      {results.length === 0 && q && <p className="text-gray-400">No results found.</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {results.map(p => <PodcastCard key={p._id} podcast={p} />)}
      </div>
    </div>
  )
}
```

**Step 2: Category route**
```tsx
// public-app/app/routes/category.$slug.tsx
export async function loader({ params }: LoaderFunctionArgs) {
  const podcasts = await editorApi.getByCategory(params.slug!)
  return json({ podcasts, slug: params.slug })
}

export default function CategoryPage() {
  const { podcasts, slug } = useLoaderData<typeof loader>()
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold capitalize mb-6">{slug}</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {podcasts.map(p => <PodcastCard key={p._id} podcast={p} />)}
      </div>
    </div>
  )
}
```

**Step 3: Commit**
```bash
git commit -m "feat(public): search and category pages"
```

---

## Task 9: User Profile + Firebase Firestore

**Files:**
- Create: `public-app/app/routes/profile.tsx`
- Create: `public-app/app/hooks/useUserProfile.ts`

**Step 1: Firestore helpers**
```ts
// public-app/app/hooks/useUserProfile.ts (client-only)
import { doc, setDoc, getDoc, arrayUnion } from 'firebase/firestore'

export async function getUserProfile(userId: string) {
  const ref = doc(db, 'users', userId)
  const snap = await getDoc(ref)
  return snap.exists() ? snap.data() : { history: [], saved: [], ratings: {} }
}

export async function addToHistory(userId: string, episodeId: string) {
  await setDoc(doc(db, 'users', userId), { history: arrayUnion(episodeId) }, { merge: true })
}

export async function savePodcast(userId: string, podcastId: string) {
  await setDoc(doc(db, 'users', userId), { saved: arrayUnion(podcastId) }, { merge: true })
}

export async function ratePodcast(userId: string, podcastId: string, rating: number) {
  await setDoc(doc(db, 'users', userId), { ratings: { [podcastId]: rating } }, { merge: true })
}
```

**Step 2: Profile page with login/logout and history display**

**Step 3: Auto-save to history when episode plays**
In `EpisodeList`, after calling `play()`, also call `addToHistory(userId, episodeId)` if user is logged in.

**Step 4: Commit**
```bash
git commit -m "feat(public): user profile with Firebase Firestore history and saved items"
```

---

## Task 10: Security

**Step 1:** All rendered data goes through React JSX — no `dangerouslySetInnerHTML` → XSS safe.

**Step 2:** `EDITOR_PUBLIC_API_KEY` stays server-side in Remix loaders — never exposed to browser.

**Step 3:** Only `VITE_*` env vars go to the browser — Firebase config and Supabase anon key only.

**Step 4:** Add CSP header in `entry.server.tsx`
```ts
responseHeaders.set(
  'Content-Security-Policy',
  "default-src 'self'; media-src *; img-src * data:; script-src 'self' 'unsafe-inline'"
)
```

**Step 5:** Input sanitization — all search queries use `encodeURIComponent` in `editorApi.server.ts`.

**Step 6: Commit**
```bash
git commit -m "security(public): CSP, no exposed secrets, XSS protection"
```

---

## Task 11: Responsive Design Pass

**Step 1:** Verify all grids use responsive classes:
- `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Podcast detail: flex-col on mobile, flex-row on sm+

**Step 2:** MiniPlayer readable on 375px: truncate long titles, keep controls accessible.

**Step 3:** Navbar: hide Browse/Profile text on mobile, show icons only.

**Step 4: Commit**
```bash
git commit -m "style(public): responsive layouts for all screen sizes"
```

---

## Task 12: Build Verification

**Step 1:** TypeScript check
```bash
npx tsc --noEmit
```
Expected: No errors.

**Step 2:** Build
```bash
npm run build
```
Expected: Remix build succeeds.

**Step 3: Commit**
```bash
git commit -m "chore(public): build verification passed"
```
