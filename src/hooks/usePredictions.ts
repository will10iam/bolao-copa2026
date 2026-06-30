import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import type { Prediction } from '@/types'

interface UsePredictionsResult {
  /** Mapa matchId -> Prediction, para lookup O(1) na lista de jogos. */
  predictionsByMatch: Record<string, Prediction>
  isLoading: boolean
}

/** Escuta em tempo real os palpites do usuário autenticado. */
export function usePredictions(): UsePredictionsResult {
  const uid = useAuthStore((s) => s.firebaseUser?.uid)
  const [predictionsByMatch, setPredictionsByMatch] = useState<Record<string, Prediction>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setPredictionsByMatch({})
      setIsLoading(false)
      return
    }

    const q = query(collection(db, 'predictions'), where('userId', '==', uid))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const map: Record<string, Prediction> = {}
        snap.docs.forEach((d) => {
          const data = { id: d.id, ...d.data() } as Prediction
          map[data.matchId] = data
        })
        setPredictionsByMatch(map)
        setIsLoading(false)
      },
      () => setIsLoading(false)
    )

    return unsubscribe
  }, [uid])

  return { predictionsByMatch, isLoading }
}
