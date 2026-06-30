import { useState } from 'react'
import { clsx } from 'clsx'
import { Button, Modal } from '@/components/ui'
import { TeamBadge } from '@/components/shared'
import { ResultForm } from './ResultForm'
import { MatchForm } from './MatchForm'
import { LiveScoreForm } from './LiveScoreForm'
import { reopenMatch } from '@/lib/adminService'
import { formatMatchDateTime, isPast } from '@/utils/date'
import { toast } from '@/store/toastStore'
import type { Match } from '@/types'
import styles from './AdminMatchCard.module.css'

interface AdminMatchCardProps {
  match: Match
}

export function AdminMatchCard({ match }: AdminMatchCardProps) {
  const [showResult, setShowResult] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showLive, setShowLive] = useState(false)
  const [isReopening, setIsReopening] = useState(false)

  const started = isPast(match.dataHora)

  async function handleReopen() {
    if (!confirm('Reabrir esta partida? Os pontos já calculados NÃO serão revertidos automaticamente.')) return
    setIsReopening(true)
    try {
      await reopenMatch(match.id)
      toast.info('Partida reaberta')
    } catch {
      toast.error('Erro ao reabrir partida')
    } finally {
      setIsReopening(false)
    }
  }

  return (
    <>
      <div className={clsx(styles.card, match.encerrado && styles.closed)}>
        <div className={styles.info}>
          <div className={styles.teams}>
            <TeamBadge escudo={match.timeCasa.escudo}  />
            <span className={styles.sigla}>{match.timeCasa.sigla}</span>
            {match.golsCasa != null ? (
              <span className={styles.score}>{match.golsCasa} x {match.golsFora}</span>
            ) : (
              <span className={styles.vs}>x</span>
            )}
            <span className={styles.sigla}>{match.timeFora.sigla}</span>
            <TeamBadge escudo={match.timeFora.escudo} />
          </div>
          <div className={styles.meta}>
            <span className={styles.fase}>{match.fase}</span>
            <span className={styles.date}>{formatMatchDateTime(match.dataHora)}</span>
            {match.encerrado && <span className={styles.closedBadge}>Encerrado</span>}
            {!match.encerrado && started && <span className={styles.lockedBadge}>Em andamento</span>}
          </div>
        </div>

        <div className={styles.actions}>
          {/* Antes do jogo começar */}
          {!started && !match.encerrado && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setShowEdit(true)}>
                Editar
              </Button>
              <Button size="sm" onClick={() => setShowResult(true)}>
                Resultado
              </Button>
            </>
          )}

          {/* Jogo em andamento */}
          {started && !match.encerrado && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setShowLive(true)}>
                🔴 Ao vivo
              </Button>
              <Button size="sm" onClick={() => setShowResult(true)}>
                Encerrar
              </Button>
            </>
          )}

          {/* Jogo encerrado */}
          {match.encerrado && (
            <>
              <Button size="sm" onClick={() => setShowResult(true)}>
                Corrigir
              </Button>
              <Button size="sm" variant="danger" isLoading={isReopening} onClick={handleReopen}>
                Reabrir
              </Button>
            </>
          )}
        </div>
      </div>

      <Modal isOpen={showLive} onClose={() => setShowLive(false)}>
        <LiveScoreForm match={match} onClose={() => setShowLive(false)} />
      </Modal>

      <Modal isOpen={showResult} onClose={() => setShowResult(false)}>
        <ResultForm match={match} onSuccess={() => setShowResult(false)} onCancel={() => setShowResult(false)} />
      </Modal>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)}>
        <MatchForm match={match} onSuccess={() => setShowEdit(false)} onCancel={() => setShowEdit(false)} />
      </Modal>
    </>
  )
}
