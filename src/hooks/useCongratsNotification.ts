import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { onNewCongrats, type CongratEntry } from '@/lib/congratsService'
import { toast } from '@/store/toastStore'
import type { AppUser } from '@/types'

const SESSION_KEY = 'bolao_last_congrats_seen'

/**
 * Escuta a coleção congratulations/{uid} do usuário logado.
 * Se for o campeão (posição 1 no ranking), notifica via toast
 * sobre novos parabéns desde a última sessão.
 */
export function useCongratsNotification(isChampion: boolean) {
  const appUser = useAuthStore((s) => s.appUser) as (AppUser & { uid: string }) | null
  const shownRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!appUser || !isChampion) return

    // Carrega o timestamp da última vez que viu os parabéns
    let lastSeen = 0
    try {
      const stored = localStorage.getItem(`${SESSION_KEY}_${appUser.uid}`)
      if (stored) lastSeen = parseInt(stored, 10)
    } catch { /* noop */ }

    const unsub = onNewCongrats(appUser.uid, (entries: CongratEntry[]) => {
      const newOnes = entries.filter((e) => {
        const sentAt = new Date(e.sentAt).getTime()
        return sentAt > lastSeen && !shownRef.current.has(e.fromUid)
      })

      newOnes.forEach((e) => {
        shownRef.current.add(e.fromUid)
        toast.success(`🏆 ${e.fromName} te deu parabéns pelo título!`)
      })

      // Atualiza o timestamp para não mostrar de novo
      if (newOnes.length > 0) {
        const now = Date.now()
        try {
          localStorage.setItem(`${SESSION_KEY}_${appUser.uid}`, String(now))
        } catch { /* noop */ }
      }
    })

    return unsub
  }, [appUser?.uid, isChampion])
}
