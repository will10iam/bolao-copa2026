import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './useAuth'
import { FullPageLoader } from '@/components/ui/FullPageLoader'

/**
 * Protege rotas administrativas.
 * A verificação de role aqui é apenas de UX (esconder a tela);
 * a segurança real é garantida pelas Firestore Rules (ver DATABASE.md),
 * que validam role === "admin" no documento users/{uid} no servidor.
 */
export function AdminRoute() {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()

  if (isLoading) return <FullPageLoader />

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
