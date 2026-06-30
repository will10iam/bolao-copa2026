import { useState } from 'react'
import { Modal, Skeleton } from '@/components/ui'
import { UserAvatar } from './UserAvatar'
import { useUserRecentPredictions } from '@/hooks/useUserRecentPredictions'
import { useMatches } from '@/hooks/useMatches'
import type { RankingEntry } from '@/hooks/useRanking'
import type { AppUser } from '@/types'
import styles from './UserProfileModal.module.css'

interface UserProfileModalProps {
  user: RankingEntry | null
  isOpen: boolean
  onClose: () => void
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }
const PAGE_SIZE = 10

export function UserProfileModal({ user, isOpen, onClose }: UserProfileModalProps) {
  const { predictions, isLoading } = useUserRecentPredictions(isOpen ? user?.uid ?? null : null)
  const { matches } = useMatches()
  const [page, setPage] = useState(0)

  const matchMap = Object.fromEntries(matches.map((m) => [m.id, m]))

  if (!user) return null

  const medal    = MEDALS[user.position]
  const aceitaPix = (user as AppUser & { aceitaPix?: boolean | null }).aceitaPix
  const photoURL  = (user as AppUser & { photoURL?: string | null }).photoURL

  const totalPages = Math.ceil(predictions.length / PAGE_SIZE)
  const paginated  = predictions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  // Só conta palpites de jogos encerrados para estatísticas
  const encerrados = predictions.filter((p) => matchMap[p.matchId]?.encerrado)
  /* const totalPts   = encerrados.reduce((s, p) => s + (p.pontos ?? 0), 0) */
  const exactos    = encerrados.filter((p) => p.pontos === 10).length
  const winners    = encerrados.filter((p) => p.pontos === 5).length
  const erros      = encerrados.filter((p) => p.pontos === 0).length

  function handleClose() {
    setPage(0)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className={styles.wrapper}>

        {/* Header */}
        <div className={styles.header}>
          <UserAvatar nome={user.nome} photoURL={photoURL} size="lg" />
          <div className={styles.info}>
            <div className={styles.nameRow}>
              <h3 className={styles.name}>{user.nome}</h3>
              {aceitaPix === true && (
                <span className={styles.pixIcon} title="Aceita o Pix">💸</span>
              )}
            </div>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{medal ?? `${user.position}º`}</span>
                <span className={styles.statLabel}>Posição</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{user.pontuacaoTotal}</span>
                <span className={styles.statLabel}>Pontos</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{predictions.length}</span>
                <span className={styles.statLabel}>Palpites</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mini stats de acerto */}
        {!isLoading && encerrados.length > 0 && (
          <div className={styles.miniStats}>
            <div className={styles.miniStat}>
              <span className={`${styles.miniVal} ${styles.exact}`}>{exactos}</span>
              <span className={styles.miniLabel}>Exatos</span>
            </div>
            <div className={styles.miniStat}>
              <span className={`${styles.miniVal} ${styles.winner}`}>{winners}</span>
              <span className={styles.miniLabel}>Vencedor</span>
            </div>
            <div className={styles.miniStat}>
              <span className={`${styles.miniVal} ${styles.wrong}`}>{erros}</span>
              <span className={styles.miniLabel}>Erros</span>
            </div>
            <div className={styles.miniStat}>
              <span className={`${styles.miniVal} ${styles.accent}`}>{encerrados.length}</span>
              <span className={styles.miniLabel}>Jogos</span>
            </div>
          </div>
        )}

        {/* Lista de palpites */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h4 className={styles.sectionTitle}>
              Palpites
              {!isLoading && (
                <span className={styles.sectionCount}>{predictions.length}</span>
              )}
            </h4>
            {totalPages > 1 && (
              <span className={styles.pageInfo}>
                {page + 1} / {totalPages}
              </span>
            )}
          </div>

          {isLoading && (
            <div className={styles.list}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className={styles.predRow}>
                  <Skeleton width="55%" height={14} />
                  <Skeleton width={48} height={14} />
                </div>
              ))}
            </div>
          )}

          {!isLoading && predictions.length === 0 && (
            <p className={styles.empty}>Nenhum palpite registrado ainda.</p>
          )}

          {!isLoading && predictions.length > 0 && (
            <>
              <div className={styles.list}>
                {paginated.map((pred) => {
                  const match = matchMap[pred.matchId]
                  return (
                    <div key={pred.id} className={styles.predRow}>
                      <div className={styles.predInfo}>
                        <span className={styles.predMatch}>
                          {match
                            ? `${match.timeCasa.sigla} x ${match.timeFora.sigla}`
                            : 'Jogo removido'}
                        </span>
                        <span className={styles.predScore}>
                          Palpite: <strong>{pred.golsCasa} x {pred.golsFora}</strong>
                          {match?.encerrado && (
                            <span className={styles.predReal}>
                              {' '}· Real: {match.golsCasa} x {match.golsFora}
                            </span>
                          )}
                        </span>
                        {match && (
                          <span className={styles.predFase}>{match.fase}</span>
                        )}
                      </div>
                      <span className={pointsClass(pred.pontos, match?.encerrado ?? false, styles)}>
                        {match?.encerrado ? `${pred.pontos} pts` : '—'}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    className={styles.pageBtn}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    aria-label="Página anterior"
                  >
                    ‹
                  </button>
                  <span className={styles.pageNumbers}>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i}
                        className={`${styles.pageNumber} ${i === page ? styles.pageActive : ''}`}
                        onClick={() => setPage(i)}
                        aria-label={`Página ${i + 1}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </span>
                  <button
                    className={styles.pageBtn}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                    aria-label="Próxima página"
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}

function pointsClass(pts: number, encerrado: boolean, styles: Record<string, string>) {
  if (!encerrado) return styles.ptsPending
  if (pts === 10) return `${styles.pts} ${styles.ptsExact}`
  if (pts === 5)  return `${styles.pts} ${styles.ptsWinner}`
  return `${styles.pts} ${styles.ptsWrong}`
}
