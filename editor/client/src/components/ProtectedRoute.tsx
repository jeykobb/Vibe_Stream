import { Outlet } from 'react-router-dom'

export function ProtectedRoute() {
  // DEV BYPASS: Direct access to dashboard without sign-in
  return <Outlet />
}
