import { useEffect, useState } from 'react'
import { Card, Button } from '@/components/ui'
import { TeamBadge } from './TeamBadge'
import { ScoreInput } from './ScoreInput'
import { StatusBadge, type StatusBadgeVariant } from './StatusBadge'
import { AllPredictionsModal } from './AllPredictionsModal'
import { formatMatchDateTime, isPast } from '@/utils/date'
import { calculateMatchPoints } from '@/utils/scoring'
import { savePrediction } from '@/lib/predictionsService'
import { isBolaoOpen } from '@/config/bolao'
import { toast } from '@/store/toastStore'
import type { Match, Prediction } from '@/types'
import styles from './GameCard.module.css'

interface GameCardProps {
  match: Match
  prediction?: Prediction
  userId: string
}

function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

export function GameCard({ match, prediction, userId }: GameCardProps) {
  const bolaoOpen = isBolaoOpen()

  /**
   * Palpite bloqueado para edição se:
   * - Jogo encerrado, OU
   * - Horário passou, OU
   * - Bolão não aberto, OU
   * - Usuário JÁ salvou o palpite (após salvar, não pode mais editar)
   */
  const alreadySaved = !!prediction
  const timeLocked   = match.encerrado || isPast(match.dataHora)
  const locked       = !bolaoOpen || timeLocked || alreadySaved

  const hasLiveScore = match.golsCasa != null && match.golsFora != null

  const [golsCasa, setGolsCasa] = useState<number>(prediction?.golsCasa ?? 0)
  const [golsFora, setGolsFora] = useState<number>(prediction?.golsFora ?? 0)
  const [isSaving, setIsSaving] = useState(false)
  const [showAllPredictions, setShowAllPredictions] = useState(false)

  useEffect(() => {
    if (prediction) {
      setGolsCasa(prediction.golsCasa)
      setGolsFora(prediction.golsFora)
    }
  }, [prediction])

  // Pontos provisórios durante o jogo
  const livePoints =
    prediction && hasLiveScore
      ? calculateMatchPoints(
          { golsCasa: prediction.golsCasa, golsFora: prediction.golsFora },
          { golsCasa: match.golsCasa!, golsFora: match.golsFora! }
        )
      : null

  const finalPoints  = match.encerrado && prediction ? prediction.pontos : null
  const pointsToShow = finalPoints ?? livePoints

  const isLive = isPast(match.dataHora) && !match.encerrado

  let statusVariant: StatusBadgeVariant = 'open'
  if (timeLocked)   statusVariant = 'closed'
  else if (alreadySaved) statusVariant = 'saved'

  async function handleSave() {
    setIsSaving(true)
    try {
      await savePrediction({ userId, matchId: match.id, golsCasa, golsFora })
      toast.success('Palpite salvo — não é possível alterar depois!')
    } catch {
      toast.error('Não foi possível salvar o palpite')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Card className={styles.card}>
        <div className={styles.topRow}>
          <span className={styles.fase}>{match.fase}</span>
          <div className={styles.badges}>
            {isLive && (
              <span className={styles.liveBadge}>
                <span className={styles.liveDot} />AO VIVO
              </span>
            )}
            <StatusBadge variant={statusVariant} />
          </div>
        </div>

        <div className={styles.teams}>
          <div className={styles.team}>
            <TeamBadge escudo={match.timeCasa.escudo}/>
            <span className={styles.teamName}>{match.timeCasa.sigla}</span>
          </div>

          <div className={styles.center}>
            {hasLiveScore ? (
              <div className={clsx(styles.liveScore, isLive && styles.liveScorePulsing)}>
                <span>{match.golsCasa}</span>
                <span className={styles.dash}>x</span>
                <span>{match.golsFora}</span>
              </div>
            ) : (
              <div className={styles.predictionInputs}>
                <ScoreInput
                  value={golsCasa}
                  onChange={setGolsCasa}
                  disabled={locked}
                  label={`Gols do ${match.timeCasa.nome}`}
                />
                <span className={styles.dash}>x</span>
                <ScoreInput
                  value={golsFora}
                  onChange={setGolsFora}
                  disabled={locked}
                  label={`Gols do ${match.timeFora.nome}`}
                />
              </div>
            )}
            <span className={styles.dateTime}>{formatMatchDateTime(match.dataHora)}</span>
          </div>

          <div className={styles.team}>
            <TeamBadge escudo={match.timeFora.escudo} />
            <span className={styles.teamName}>{match.timeFora.sigla}</span>
          </div>
        </div>

        <div className={styles.namesRow}>
          <span>{match.timeCasa.nome}</span>
          <span className={styles.vs}>x</span>
          <span>{match.timeFora.nome}</span>
        </div>

        {/* Resultado + pontos quando jogo iniciou */}
        {hasLiveScore && prediction && (
          <div className={styles.predictionResult}>
            <span className={styles.predictionLabel}>
              Seu palpite: <strong>{prediction.golsCasa} x {prediction.golsFora}</strong>
            </span>
            {pointsToShow !== null && (
              <span className={clsx(
                styles.pointsBadge,
                pointsToShow === 10 && styles.pointsExact,
                pointsToShow === 5  && styles.pointsWinner,
                pointsToShow === 0  && styles.pointsWrong,
              )}>
                {pointsToShow} pts
                {!match.encerrado && <span className={styles.provisional}> *</span>}
              </span>
            )}
          </div>
        )}

        {hasLiveScore && !prediction && (
          <p className={styles.noPrediction}>Você não fez palpite para este jogo.</p>
        )}

        {/* Botão salvar — só aparece se não salvou ainda e jogo não iniciou */}
        {!timeLocked && !alreadySaved && bolaoOpen && (
          <Button fullWidth onClick={handleSave} isLoading={isSaving}>
            Salvar Palpite
          </Button>
        )}

        {/* Aviso palpite salvo e bloqueado */}
        {alreadySaved && !timeLocked && (
          <p className={styles.savedNotice}>
            🔒 Palpite salvo. Não é possível alterar.
          </p>
        )}

        {/* Ver palpites de todos — só após salvar o próprio palpite ou jogo encerrado */}
        {(alreadySaved || match.encerrado) && (
          <button
            className={styles.allPredictionsBtn}
            onClick={() => setShowAllPredictions(true)}
          >
            Ver Palpites de Todos
          </button>
        )}

        {/* Se não salvou e jogo não iniciou — aviso */}
        {!alreadySaved && !timeLocked && bolaoOpen && (
          <p className={styles.hiddenNotice}>
            👁 Os palpites dos outros participantes ficam visíveis após você salvar o seu.
          </p>
        )}
      </Card>

      <AllPredictionsModal
        match={match}
        isOpen={showAllPredictions}
        onClose={() => setShowAllPredictions(false)}
      />
    </>
  )
}
