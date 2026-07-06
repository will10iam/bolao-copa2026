import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ToastContainer } from '@/components/ui'
import { AuthProvider } from '@/features/auth'
import { NewRulesNotice } from '@/components/shared/NewRulesNotice'

function AppInner() {
  return (
    <>
      <RouterProvider router={router} />
      <NewRulesNotice />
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
