import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useRanking } from './useRanking'
import { calculateMatchPoints } from '@/utils/scoring'
import type { Prediction, Match } from '@/types'

export interface UserPredictionEntry {
  uid: string
  nome: string
  golsCasa: number | null
  golsFora: number | null
  pontosProvisórios: number | null
}

interface UseMatchPredictionsResult {
  entries: UserPredictionEntry[]
  isLoading: boolean
}

/**
 * Retorna todos os usuários registrados com seus palpites para uma partida.
 * Calcula pontos provisórios no frontend quando o jogo tem placar mas não
 * está encerrado ainda (placar em tempo real).
 */
export function useMatchPredictions(match: Match): UseMatchPredictionsResult {
  const { ranking, isLoading: isRankingLoading } = useRanking()
  const [predictionsByUser, setPredictionsByUser] = useState<Record<string, Prediction>>({})
  const [isPredictionsLoading, setIsPredictionsLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'predictions'), where('matchId', '==', match.id))
    const unsub = onSnapshot(q, (snap) => {
      const map: Record<string, Prediction> = {}
      snap.docs.forEach((d) => {
        const data = { id: d.id, ...d.data() } as Prediction
        map[data.userId] = data
      })
      setPredictionsByUser(map)
      setIsPredictionsLoading(false)
    })
    return unsub
  }, [match.id])

  const hasLiveScore = match.golsCasa != null && match.golsFora != null

  const entries: UserPredictionEntry[] = ranking.map((user) => {
    const prediction = predictionsByUser[user.uid]

    if (!prediction) {
      return {
        uid: user.uid,
        nome: user.nome,
        golsCasa: null,
        golsFora: null,
        pontosProvisórios: null,
      }
    }

    let pontosProvisórios: number | null = null

    if (match.encerrado) {
      // Jogo encerrado: usa os pontos calculados pela Cloud Function
      pontosProvisórios = prediction.pontos
    } else if (hasLiveScore) {
      // Jogo em andamento: calcula provisoriamente no frontend
      pontosProvisórios = calculateMatchPoints(
        { golsCasa: prediction.golsCasa, golsFora: prediction.golsFora },
        { golsCasa: match.golsCasa!, golsFora: match.golsFora! }
      )
    }

    return {
      uid: user.uid,
      nome: user.nome,
      golsCasa: prediction.golsCasa,
      golsFora: prediction.golsFora,
      pontosProvisórios,
    }
  })

  return {
    entries,
    isLoading: isRankingLoading || isPredictionsLoading,
  }
}
