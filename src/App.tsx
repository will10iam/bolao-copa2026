import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ToastContainer } from '@/components/ui'
import { AuthProvider } from '@/features/auth'
import { PixModal } from '@/components/shared/PixModal'
import { usePixModal } from '@/hooks/usePixModal'

function AppInner() {
  const { showPixModal, closePixModal } = usePixModal()
  return (
    <>
      <RouterProvider router={router} />
      <PixModal isOpen={showPixModal} onClose={closePixModal} />
      <ToastContainer />
    </>
  )
}

export function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
