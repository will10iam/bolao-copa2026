import { clsx } from 'clsx'
import { Modal, Skeleton } from '@/components/ui'
import { useMatchPredictions } from '@/hooks/useMatchPredictions'
import type { Match } from '@/types'
import styles from './AllPredictionsModal.module.css'

interface AllPredictionsModalProps {
  match: Match
  isOpen: boolean
  onClose: () => void
}

export function AllPredictionsModal({ match, isOpen, onClose }: AllPredictionsModalProps) {
  const { entries, isLoading } = useMatchPredictions(match)

  const hasLiveScore = match.golsCasa != null && match.golsFora != null

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <h3 className={styles.title}>Palpites de todos</h3>
          <p className={styles.subtitle}>
            {match.timeCasa.nome} x {match.timeFora.nome}
          </p>
          {hasLiveScore && !match.encerrado && (
            <div className={styles.liveBadge}>
              <span className={styles.liveDot} aria-hidden="true" />
              Placar ao vivo: {match.golsCasa} x {match.golsFora}
            </div>
          )}
          {match.encerrado && (
            <div className={styles.finalBadge}>
              Resultado final: {match.golsCasa} x {match.golsFora}
            </div>
          )}
        </div>

        <div className={styles.list}>
          {isLoading && (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.row}>
                <Skeleton variant="circle" width={32} height={32} />
                <Skeleton variant="text" width="40%" height={14} />
                <Skeleton variant="text" width={60} height={14} />
              </div>
            ))
          )}

          {!isLoading && entries.map((entry) => {
            const hasPrediction = entry.golsCasa !== null && entry.golsFora !== null
            const pts = entry.pontosProvisórios

            return (
              <div key={entry.uid} className={styles.row}>
                <div className={styles.avatar} aria-hidden="true">
                  {entry.nome.charAt(0).toUpperCase()}
                </div>

                <span className={styles.name}>{entry.nome}</span>

                <div className={styles.right}>
                  {hasPrediction ? (
                    <>
                      <span className={styles.score}>
                        {entry.golsCasa} x {entry.golsFora}
                      </span>
                      {pts !== null && hasLiveScore && (
                        <span className={clsx(
                          styles.points,
                          pts === 10 && styles.pointsExact,
                          pts === 5 && styles.pointsWinner,
                          pts === 0 && styles.pointsWrong,
                        )}>
                          {pts} pts
                        </span>
                      )}
                    </>
                  ) : (
                    <span className={styles.noPrediction}>Sem palpite</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Modal>
  )
}
