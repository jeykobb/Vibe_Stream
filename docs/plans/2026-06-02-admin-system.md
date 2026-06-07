# Admin System Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Build the Admin System — a Next.js 14 dashboard for managing RSS feeds, ingestion jobs, and raw podcast data with server-side rendering.

**Architecture:** Standalone Next.js 14 (App Router) application. Uses PostgreSQL via Supabase as its database. Exposes REST API routes (`/api/*`) consumed by the Editor System. JWT-based auth with Admin-only role guard via Supabase Auth + middleware.

**Tech Stack:** Next.js 14 (App Router), React 18, TypeScript, TanStack Query (client components), Axios, Zod, shadcn/ui + Tailwind CSS, Supabase (PostgreSQL + Auth), Supabase SSR, date-fns.

**Framework:** Next.js 14 (App Router) — different from Editor (Vite) and Public (Remix).
**Database:** PostgreSQL via Supabase — different from Editor (MongoDB) and Public (Firebase Firestore).

---

## Task 1: Project Scaffold

**Files:**
- Create: `admin/` (Next.js project root)
- Create: `admin/.env.local.example`

**Step 1: Scaffold Next.js 14 project**
```bash
cd admin
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```
Expected: Next.js 14 project scaffolded with App Router and Tailwind.

**Step 2: Install dependencies**
```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install axios zod date-fns
npm install @supabase/supabase-js @supabase/ssr
```

**Step 3: Create `.env.local.example`**
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

**Step 4: Run dev server**
```bash
npm run dev
```
Expected: Next.js at http://localhost:3000

**Step 5: Commit**
```bash
git add admin/
git commit -m "chore: scaffold admin system next.js 14 project"
```

---

## Task 2: Supabase Client Setup (Server + Client)

**Files:**
- Create: `admin/src/lib/supabase/server.ts`
- Create: `admin/src/lib/supabase/client.ts`
- Create: `admin/src/middleware.ts`

**Step 1: Server-side Supabase client (for Server Components and Route Handlers)**
```ts
// admin/src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

**Step 2: Browser-side Supabase client (for Client Components)**
```ts
// admin/src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**Step 3: Middleware — protect all routes except `/login`**
```ts
// admin/src/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const isLoginPage = request.nextUrl.pathname === '/login'

  if (!user && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Check admin role
  if (user && !isLoginPage) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/public).*)'],
}
```

**Step 4: Commit**
```bash
git commit -m "feat(admin): supabase server/client setup + middleware auth guard"
```

---

## Task 3: Login Page

**Files:**
- Create: `admin/src/app/login/page.tsx`
- Create: `admin/src/app/login/actions.ts`

**Step 1: Server Action for login**
```ts
// admin/src/app/login/actions.ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export async function loginAction(formData: FormData) {
  const result = schema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!result.success) return { error: result.error.issues[0].message }

  const supabase = createClient()
  const { error } = await supabase.auth.signInWithPassword(result.data)
  if (error) return { error: error.message }

  redirect('/')
}
```

**Step 2: Login page (Server Component with Client form)**
```tsx
// admin/src/app/login/page.tsx
import { loginAction } from './actions'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-950">
      <form action={loginAction} className="bg-gray-900 p-8 rounded-2xl w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-white">Admin Login</h1>
        <input name="email" type="email" placeholder="Email" required
          className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700" />
        <input name="password" type="password" placeholder="Password" required
          className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700" />
        <button type="submit"
          className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700">
          Sign In
        </button>
      </form>
    </main>
  )
}
```

**Step 3: Commit**
```bash
git commit -m "feat(admin): login page with server action and zod validation"
```

---

## Task 4: App Shell (Layout + Sidebar)

**Files:**
- Create: `admin/src/app/(dashboard)/layout.tsx`
- Create: `admin/src/components/Sidebar.tsx`

**Step 1: Dashboard layout with sidebar**
```tsx
// admin/src/app/(dashboard)/layout.tsx
import { Sidebar } from '@/components/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
```

**Step 2: Sidebar with nav links**
```tsx
// admin/src/components/Sidebar.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/feeds', label: 'RSS Feeds' },
  { href: '/jobs', label: 'Job Logs' },
  { href: '/raw-data', label: 'Raw Data' },
  { href: '/failed-jobs', label: 'Failed Jobs' },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="w-56 bg-gray-900 border-r border-gray-800 p-4 space-y-1">
      <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">Admin</p>
      {links.map(l => (
        <Link key={l.href} href={l.href}
          className={`block px-3 py-2 rounded-lg text-sm transition ${
            pathname === l.href
              ? 'bg-indigo-600 text-white'
              : 'text-gray-400 hover:bg-gray-800 hover:text-white'
          }`}>
          {l.label}
        </Link>
      ))}
    </aside>
  )
}
```

**Step 3: Commit**
```bash
git commit -m "feat(admin): dashboard layout with sidebar navigation"
```

---

## Task 5: Dashboard Page (Server Component)

**Files:**
- Create: `admin/src/app/(dashboard)/page.tsx`

**Step 1: Fetch stats server-side directly from Supabase**
```tsx
// admin/src/app/(dashboard)/page.tsx
import { createClient } from '@/lib/supabase/server'

async function getStats() {
  const supabase = createClient()
  const [podcasts, episodes, failedJobs] = await Promise.all([
    supabase.from('podcasts').select('id', { count: 'exact', head: true }),
    supabase.from('episodes').select('id', { count: 'exact', head: true }),
    supabase.from('ingestion_jobs').select('id', { count: 'exact', head: true }).eq('status', 'error'),
  ])
  return {
    totalPodcasts: podcasts.count ?? 0,
    totalEpisodes: episodes.count ?? 0,
    failedJobs: failedJobs.count ?? 0,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        <StatCard label="Total Podcasts" value={stats.totalPodcasts} />
        <StatCard label="Total Episodes" value={stats.totalEpisodes} />
        <StatCard label="Failed Jobs" value={stats.failedJobs} color="red" />
      </div>
    </div>
  )
}

function StatCard({ label, value, color = 'indigo' }: { label: string; value: number; color?: string }) {
  return (
    <div className={`bg-gray-900 border border-gray-800 rounded-2xl p-6`}>
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-4xl font-bold mt-2 text-${color}-400`}>{value}</p>
    </div>
  )
}
```

**Step 2: Commit**
```bash
git commit -m "feat(admin): dashboard stats as server component"
```

---

## Task 6: RSS Feed Manager

**Files:**
- Create: `admin/src/app/(dashboard)/feeds/page.tsx`
- Create: `admin/src/app/(dashboard)/feeds/actions.ts`
- Create: `admin/src/components/AddFeedForm.tsx`

**Step 1: Server action to add feed**
```ts
// admin/src/app/(dashboard)/feeds/actions.ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const schema = z.object({
  url: z.string().url(),
  category: z.string().min(1),
})

export async function addFeedAction(formData: FormData) {
  const result = schema.safeParse({ url: formData.get('url'), category: formData.get('category') })
  if (!result.success) return { error: result.error.issues[0].message }

  const supabase = createClient()
  const { error } = await supabase.from('feeds').insert({
    url: result.data.url,
    category: result.data.category,
    status: 'pending',
  })
  if (error) return { error: error.message }
  revalidatePath('/feeds')
}
```

**Step 2: Feeds page — Server Component fetches feeds**
```tsx
// admin/src/app/(dashboard)/feeds/page.tsx
import { createClient } from '@/lib/supabase/server'
import { AddFeedForm } from '@/components/AddFeedForm'

export default async function FeedsPage() {
  const supabase = createClient()
  const { data: feeds = [] } = await supabase
    .from('feeds')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">RSS Feeds</h1>
      <AddFeedForm />
      <div className="mt-8 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-3 text-left">URL</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Last Synced</th>
            </tr>
          </thead>
          <tbody>
            {feeds.map((f: any) => (
              <tr key={f.id} className="border-t border-gray-800 hover:bg-gray-900/50">
                <td className="px-4 py-3 text-gray-300 truncate max-w-xs">{f.url}</td>
                <td className="px-4 py-3">{f.category}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    f.status === 'active' ? 'bg-green-900 text-green-300' :
                    f.status === 'failed' ? 'bg-red-900 text-red-300' :
                    'bg-yellow-900 text-yellow-300'
                  }`}>{f.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-400">{f.last_synced ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

**Step 3: Commit**
```bash
git commit -m "feat(admin): RSS feed manager with server actions"
```

---

## Task 7: Ingestion Job Logs

**Files:**
- Create: `admin/src/app/(dashboard)/jobs/page.tsx`

**Step 1: Job logs page — Server Component**
```tsx
export default async function JobLogsPage() {
  const supabase = createClient()
  const { data: jobs = [] } = await supabase
    .from('ingestion_jobs')
    .select('*, feeds(url)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Job Logs</h1>
      <table className="w-full text-sm">
        <thead><tr>
          <th>Feed</th><th>Status</th><th>Message</th><th>Time</th>
        </tr></thead>
        <tbody>
          {jobs.map((j: any) => (
            <tr key={j.id}>
              <td className="truncate max-w-xs">{j.feeds?.url}</td>
              <td><span data-status={j.status}>{j.status}</span></td>
              <td>{j.message}</td>
              <td>{new Date(j.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

**Step 2: Commit**
```bash
git commit -m "feat(admin): ingestion job logs page"
```

---

## Task 8: Failed Jobs + Retry

**Files:**
- Create: `admin/src/app/(dashboard)/failed-jobs/page.tsx`
- Create: `admin/src/app/(dashboard)/failed-jobs/actions.ts`

**Step 1: Retry server action**
```ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function retryJobAction(jobId: string) {
  const supabase = createClient()
  await supabase.from('ingestion_jobs').update({ status: 'pending' }).eq('id', jobId)
  revalidatePath('/failed-jobs')
}
```

**Step 2: Failed jobs page with retry button (Client Component for interaction)**

**Step 3: Commit**
```bash
git commit -m "feat(admin): failed jobs queue with retry server action"
```

---

## Task 9: Raw Podcast Data Viewer

**Files:**
- Create: `admin/src/app/(dashboard)/raw-data/page.tsx`

**Step 1: Paginated raw data — server component with searchParams**
```tsx
export default async function RawDataPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Number(searchParams.page ?? 1)
  const pageSize = 20
  const supabase = createClient()
  const { data: podcasts } = await supabase
    .from('podcasts')
    .select('*')
    .range((page - 1) * pageSize, page * pageSize - 1)
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Raw Podcast Data</h1>
      <pre className="bg-gray-900 rounded-xl p-4 overflow-auto text-xs text-gray-300 max-h-[600px]">
        {JSON.stringify(podcasts, null, 2)}
      </pre>
      <div className="flex gap-4 mt-4">
        {page > 1 && <a href={`?page=${page - 1}`} className="btn">← Prev</a>}
        <span className="text-gray-400">Page {page}</span>
        <a href={`?page=${page + 1}`} className="btn">Next →</a>
      </div>
    </div>
  )
}
```

**Step 2: Commit**
```bash
git commit -m "feat(admin): raw podcast data viewer with pagination"
```

---

## Task 10: Public API Route Handler (for Editor System)

**Files:**
- Create: `admin/src/app/api/public/podcasts/route.ts`
- Create: `admin/src/app/api/public/feeds/route.ts`

**Step 1: Public GET endpoint — returns ingested podcasts for Editor to consume**
```ts
// admin/src/app/api/public/podcasts/route.ts
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = createClient()
  const { searchParams } = new URL(request.url)
  const page = Number(searchParams.get('page') ?? 1)

  const { data, error } = await supabase
    .from('podcasts')
    .select('id, title, description, feed_url, image_url, category, ingested_at')
    .eq('status', 'ingested')
    .range((page - 1) * 20, page * 20 - 1)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
```

**Step 2: Commit**
```bash
git commit -m "feat(admin): public API routes for Editor System consumption"
```

---

## Task 11: Security Hardening

**Step 1:** Add API key validation middleware for inter-system API calls
```ts
// In each /api/public route handler, validate X-API-Key header:
const apiKey = request.headers.get('X-API-Key')
if (apiKey !== process.env.INTER_SYSTEM_API_KEY) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

**Step 2:** Add `INTER_SYSTEM_API_KEY` to `.env.local.example`

**Step 3:** Verify no `SUPABASE_SERVICE_ROLE_KEY` is in any client-side code
```bash
grep -r "SERVICE_ROLE" admin/src/app --include="*.tsx" --include="*.ts"
```
Expected: No matches (service role key only used in server-side files).

**Step 4: Commit**
```bash
git commit -m "security(admin): API key validation for inter-system routes"
```

---

## Task 12: Build Verification

**Step 1:** Run TypeScript check
```bash
npx tsc --noEmit
```
Expected: No errors.

**Step 2:** Run build
```bash
npm run build
```
Expected: Build succeeds with no errors.

**Step 3: Commit**
```bash
git commit -m "chore(admin): build verification passed"
```
