import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import { useRanking } from './useRanking'
import type { RankingEntry } from './useRanking'

interface UseChampionModalResult {
  isOpen: boolean
  close: () => void
  champion: RankingEntry | null
  bolaoEncerrado: boolean
}

/**
 * Abre o modal do campeão toda vez que o usuário logar
 * enquanto tournament_result/main tiver encerrado: true.
 */
export function useChampionModal(): UseChampionModalResult {
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { ranking } = useRanking()
  const [bolaoEncerrado, setBolaoEncerrado] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [shown, setShown] = useState(false)

  // Escuta tournament_result/main
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'tournament_result', 'main'), (snap) => {
      const encerrado = snap.exists() && snap.data()?.encerrado === true
      setBolaoEncerrado(encerrado)
    })
    return unsub
  }, [])

  // Abre o modal quando o usuário loga e o bolão está encerrado
  useEffect(() => {
    if (firebaseUser && bolaoEncerrado && !shown) {
      setShown(true)
      setTimeout(() => setIsOpen(true), 800)
    }
    // Reset quando o usuário desloga
    if (!firebaseUser) setShown(false)
  }, [firebaseUser, bolaoEncerrado])

  const champion = ranking.length > 0 ? ranking[0] : null

  return {
    isOpen,
    close: () => setIsOpen(false),
    champion,
    bolaoEncerrado,
  }
}
