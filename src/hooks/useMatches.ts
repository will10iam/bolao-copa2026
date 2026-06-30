import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Match } from '@/types'

interface UseMatchesResult {
  matches: Match[]
  isLoading: boolean
  error: string | null
}

/** Escuta em tempo real a coleção `matches`, ordenada por data/hora. */
export function useMatches(): UseMatchesResult {
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const q = query(collection(db, 'matches'), orderBy('dataHora', 'asc'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Match)
        setMatches(data)
        setIsLoading(false)
      },
      (err) => {
        setError(err.message)
        setIsLoading(false)
      }
    )

    return unsubscribe
  }, [])

  return { matches, isLoading, error }
}
