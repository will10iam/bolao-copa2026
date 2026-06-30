import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './useAuth'
import { FullPageLoader } from '@/components/ui/FullPageLoader'

/** Impede que usuários já autenticados acessem /login, /cadastro, etc. */
export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <FullPageLoader />

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
