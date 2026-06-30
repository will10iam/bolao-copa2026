import { useState } from 'react'
import { Card, RankingRowSkeleton } from '@/components/ui'
import { RankingRow, PrizeBanner, UserProfileModal } from '@/components/shared'
import { useRanking, type RankingEntry } from '@/hooks/useRanking'
import { useAuth } from '@/features/auth'
import styles from './RankingPage.module.css'

export function RankingPage() {
  const { ranking, isLoading } = useRanking()
  const { firebaseUser } = useAuth()
  const [selectedUser, setSelectedUser] = useState<RankingEntry | null>(null)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Ranking</h1>
        <p className={styles.description}>Classificação geral, atualizada em tempo real.</p>
      </header>

      <PrizeBanner />

      <Card padding="sm">
        {isLoading && (
          <div className={styles.list}>
            {Array.from({ length: 8 }).map((_, i) => <RankingRowSkeleton key={i} />)}
          </div>
        )}

        {!isLoading && ranking.length === 0 && (
          <div className={styles.empty}>
            <span className={styles.emptyEmoji} aria-hidden="true">🏆</span>
            <p>Ainda não há pontuações registradas.</p>
          </div>
        )}

        {!isLoading && ranking.length > 0 && (
          <div className={styles.list}>
            {ranking.map((entry) => (
              <RankingRow
                key={entry.uid}
                entry={entry}
                highlight={entry.uid === firebaseUser?.uid}
                onClick={() => setSelectedUser(entry)}
              />
            ))}
          </div>
        )}
      </Card>

      <UserProfileModal
        user={selectedUser}
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  )
}
