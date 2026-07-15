import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ToastContainer } from '@/components/ui'
import { AuthProvider } from '@/features/auth'
import { NewRulesNotice } from '@/components/shared/NewRulesNotice'
import { ChampionModal } from '@/components/shared/ChampionModal'
import { useChampionModal } from '@/hooks/useChampionModal'
import { useCongratsNotification } from '@/hooks/useCongratsNotification'
import { useAuthStore } from '@/store/authStore'
import { useRanking } from '@/hooks/useRanking'

function AppInner() {
  const { isOpen, close, champion } = useChampionModal()
  const appUser = useAuthStore((s) => s.appUser)
  const { ranking } = useRanking()

  // O usuário é campeão se estiver na posição 1
  const isChampion = !!appUser && ranking.length > 0 && ranking[0].uid === appUser.uid

  // Notifica o campeão quando recebe parabéns
  useCongratsNotification(isChampion)

  return (
    <>
      <RouterProvider router={router} />
      <NewRulesNotice />
      {champion && (
        <ChampionModal
          champion={champion}
          isOpen={isOpen}
          onClose={close}
        />
      )}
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
