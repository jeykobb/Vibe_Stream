import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import ReviewQueue from './pages/ReviewQueue'
import PodcastEditor from './pages/PodcastEditor'
import PublishedEpisodes from './pages/PublishedEpisodes'
import CollectionsManager from './pages/CollectionsManager'
import SettingsPage from './pages/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/queue" element={<ReviewQueue />} />
              <Route path="/queue/:id" element={<PodcastEditor />} />
              <Route path="/editor" element={<PodcastEditor />} />
              <Route path="/published" element={<PublishedEpisodes />} />
              <Route path="/collections" element={<CollectionsManager />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
