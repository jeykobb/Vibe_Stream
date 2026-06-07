import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null
      setUser(u)
      const r =
        u?.user_metadata?.role ??
        u?.app_metadata?.role ??
        (u?.email?.includes('admin') ? 'admin' : 'editor')
      setRole(r)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      const r =
        u?.user_metadata?.role ??
        u?.app_metadata?.role ??
        (u?.email?.includes('admin') ? 'admin' : 'editor')
      setRole(r)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return { user, role, loading }
}
