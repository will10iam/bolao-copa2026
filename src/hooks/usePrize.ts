import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface UsePrizeResult {
  simCount: number
  prize: number
  isLoading: boolean
}

/**
 * Calcula o prêmio em tempo real.
 * Fórmula: (total de votos SIM - 1) × R$10
 * O -1 representa o campeão, que recebe o prêmio e não entra na soma.
 */
export function usePrize(): UsePrizeResult {
  const [simCount, setSimCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'users'), where('aceitaPix', '==', true))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setSimCount(snap.size)
        setIsLoading(false)
      },
      () => setIsLoading(false)
    )

    return unsubscribe
  }, [])

  const prize = Math.max(0, (simCount - 1) * 10)

  return { simCount, prize, isLoading }
}
