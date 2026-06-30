import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Prediction } from '@/types'

/** Busca TODOS os palpites de um usuário, ordenados por data de atualização. */
export function useUserRecentPredictions(userId: string | null) {
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!userId) { setIsLoading(false); return }

    const q = query(
      collection(db, 'predictions'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    )

    const unsub = onSnapshot(q, (snap) => {
      setPredictions(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Prediction))
      setIsLoading(false)
    }, () => setIsLoading(false))

    return unsub
  }, [userId])

  return { predictions, isLoading }
}
