import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import type { TournamentPrediction } from '@/types'

interface UseTournamentPredictionResult {
  prediction: TournamentPrediction | null
  isLoading: boolean
}

/** Escuta em tempo real o palpite especial (tournament_predictions/{uid}) do usuário. */
export function useTournamentPrediction(): UseTournamentPredictionResult {
  const uid = useAuthStore((s) => s.firebaseUser?.uid)
  const [prediction, setPrediction] = useState<TournamentPrediction | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setPrediction(null)
      setIsLoading(false)
      return
    }

    const unsubscribe = onSnapshot(
      doc(db, 'tournament_predictions', uid),
      (snap) => {
        setPrediction(snap.exists() ? (snap.data() as TournamentPrediction) : null)
        setIsLoading(false)
      },
      () => setIsLoading(false)
    )

    return unsubscribe
  }, [uid])

  return { prediction, isLoading }
}
