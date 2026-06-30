import { useMemo, useState } from 'react'
import { GameCard, OpeningNotice } from '@/components/shared'
import { GameCardSkeleton, Card } from '@/components/ui'
import { useMatches } from '@/hooks/useMatches'
import { usePredictions } from '@/hooks/usePredictions'
import { useAuth } from '@/features/auth'
import { groupMatchesByDay } from '@/utils/groupMatches'
import styles from './GamesPage.module.css'

export function GamesPage() {
  const { matches, isLoading } = useMatches()
  const { predictionsByMatch } = usePredictions()
  const { firebaseUser } = useAuth()
  const [dayIndex, setDayIndex] = useState(0)

  const dayGroups = useMemo(() => groupMatchesByDay(matches), [matches])

  // Quando os dados carregam, posiciona no dia mais próximo com jogos
  useMemo(() => {
    if (dayGroups.length === 0) return
    const today = new Date()
    const todayKey = new Date(today.getTime() - 3 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
    const idx = dayGroups.findIndex((g) => g.date >= todayKey)
    setDayIndex(idx >= 0 ? idx : dayGroups.length - 1)
  }, [dayGroups.length > 0])

  const currentGroup = dayGroups[dayIndex]

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Jogos</h1>
        <p className={styles.description}>
          Acompanhe os confrontos e registre seus palpites.
        </p>
      </header>

      <OpeningNotice />

      {isLoading && (
        <div className={styles.grid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <GameCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && dayGroups.length > 0 && (
        <>
          {/* Navegação por dia */}
          <div className={styles.dayNav}>
            <button
              className={styles.navArrow}
              onClick={() => setDayIndex((i) => Math.max(0, i - 1))}
              disabled={dayIndex === 0}
              aria-label="Dia anterior"
            >
              ‹
            </button>

            <div className={styles.dayInfo}>
              <span className={styles.dayLabel}>{currentGroup?.label}</span>
              <span className={styles.dayCounter}>
                {dayIndex + 1} de {dayGroups.length}
              </span>
            </div>

            <button
              className={styles.navArrow}
              onClick={() => setDayIndex((i) => Math.min(dayGroups.length - 1, i + 1))}
              disabled={dayIndex === dayGroups.length - 1}
              aria-label="Próximo dia"
            >
              ›
            </button>
          </div>

          {/* Jogos do dia */}
          {currentGroup && (
            <div className={styles.grid}>
              {currentGroup.matches.map((match) => (
                <GameCard
                  key={match.id}
                  match={match}
                  prediction={predictionsByMatch[match.id]}
                  userId={firebaseUser?.uid ?? ''}
                />
              ))}
            </div>
          )}
        </>
      )}

      {!isLoading && dayGroups.length === 0 && (
        <Card className={styles.empty}>
          <span className={styles.emptyEmoji} aria-hidden="true">⚽</span>
          <p>Nenhum jogo encontrado.</p>
        </Card>
      )}
    </div>
  )
}
