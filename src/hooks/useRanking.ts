import { useEffect, useState } from 'react'
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { AppUser } from '@/types'

export interface RankingEntry extends AppUser {
  position: number
}

interface UseRankingResult {
  ranking: RankingEntry[]
  isLoading: boolean
}

/**
 * Top 100 usuários ordenados por:
 * 1. pontuacaoTotal (desc)
 * 2. exactScores — placares exatos acertados (desc)
 * 3. correctWinners — vencedores corretos (desc)
 * 4. nome (asc) — último desempate alfabético
 */
export function useRanking(): UseRankingResult {
  const [ranking, setRanking] = useState<RankingEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy('pontuacaoTotal', 'desc'),
      limit(100)
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const sorted = snap.docs
          .map((d) => d.data() as AppUser)
          .sort((a, b) => {
            // 1º critério: pontuação total
            if (b.pontuacaoTotal !== a.pontuacaoTotal) {
              return b.pontuacaoTotal - a.pontuacaoTotal
            }
            // 2º critério: placares exatos
            const aExact = (a as AppUser & { exactScores?: number }).exactScores ?? 0
            const bExact = (b as AppUser & { exactScores?: number }).exactScores ?? 0
            if (bExact !== aExact) return bExact - aExact
            // 3º critério: vencedores corretos
            const aWin = (a as AppUser & { correctWinners?: number }).correctWinners ?? 0
            const bWin = (b as AppUser & { correctWinners?: number }).correctWinners ?? 0
            if (bWin !== aWin) return bWin - aWin
            // 4º critério: nome
            return a.nome.localeCompare(b.nome, 'pt-BR')
          })

        // Calcula posição (empates compartilham a mesma posição)
        const withPosition: RankingEntry[] = []
        for (let i = 0; i < sorted.length; i++) {
          const prev = withPosition[i - 1]
          const cur = sorted[i]
          const samePrev =
            prev &&
            prev.pontuacaoTotal === cur.pontuacaoTotal &&
            ((prev as AppUser & { exactScores?: number }).exactScores ?? 0) ===
              ((cur as AppUser & { exactScores?: number }).exactScores ?? 0) &&
            ((prev as AppUser & { correctWinners?: number }).correctWinners ?? 0) ===
              ((cur as AppUser & { correctWinners?: number }).correctWinners ?? 0)

          withPosition.push({
            ...cur,
            position: samePrev ? prev.position : i + 1,
          })
        }

        setRanking(withPosition)
        setIsLoading(false)
      },
      () => setIsLoading(false)
    )

    return unsubscribe
  }, [])

  return { ranking, isLoading }
}
