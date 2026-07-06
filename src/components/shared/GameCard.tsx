import { useEffect, useState } from 'react'
import { Card, Button, /* Select */} from '@/components/ui'
import { TeamBadge } from './TeamBadge'
import { ScoreInput } from './ScoreInput'
import { StatusBadge, type StatusBadgeVariant } from './StatusBadge'
import { AllPredictionsModal } from './AllPredictionsModal'
import { formatMatchDateTime, isPast } from '@/utils/date'
import { calculateMatchPoints } from '@/utils/scoring'
import { savePrediction } from '@/lib/predictionsService'
import { isBolaoOpen } from '@/config/bolao'
import { toast } from '@/store/toastStore'
import type { Match, Prediction, Classificado } from '@/types'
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
  const bolaoOpen  = isBolaoOpen()
  const timeLocked = match.encerrado || isPast(match.dataHora)

  // Palpite editável livremente até o jogo começar
  const locked = !bolaoOpen || timeLocked

  // Palpites de outros usuários só ficam visíveis após o início da partida
  const predictionsVisible = timeLocked

  const hasLiveScore = match.golsCasa != null && match.golsFora != null

  const [golsCasa, setGolsCasa] = useState<number>(prediction?.golsCasa ?? 0)
  const [golsFora, setGolsFora] = useState<number>(prediction?.golsFora ?? 0)
  const [classificado, setClassificado] = useState<Classificado | ''>(prediction?.classificado ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [showAllPredictions, setShowAllPredictions] = useState(false)

  useEffect(() => {
    if (prediction) {
      setGolsCasa(prediction.golsCasa)
      setGolsFora(prediction.golsFora)
      setClassificado(prediction.classificado ?? '')
    }
  }, [prediction])

  const isPredictingDraw = golsCasa === golsFora
  const hasSaved = !!prediction
  const hasChanges =
    !hasSaved ||
    golsCasa !== prediction?.golsCasa ||
    golsFora !== prediction?.golsFora ||
    classificado !== (prediction?.classificado ?? '')

  const livePoints =
    prediction && hasLiveScore
      ? calculateMatchPoints(
          { golsCasa: prediction.golsCasa, golsFora: prediction.golsFora, classificado: prediction.classificado },
          { golsCasa: match.golsCasa!, golsFora: match.golsFora!, classificado: match.classificado }
        )
      : null

  const finalPoints  = match.encerrado && prediction ? prediction.pontos : null
  const pointsToShow = finalPoints ?? livePoints

  const isLive = isPast(match.dataHora) && !match.encerrado

  let statusVariant: StatusBadgeVariant = 'open'
  if (timeLocked) statusVariant = 'closed'
  else if (hasSaved && !hasChanges) statusVariant = 'saved'

  const canSave = !locked && hasChanges && (!isPredictingDraw || !!classificado)

  async function handleSave() {
    if (isPredictingDraw && !classificado) {
      toast.error('Selecione quem vence nos pênaltis')
      return
    }
    setIsSaving(true)
    try {
      await savePrediction({
        userId,
        matchId: match.id,
        golsCasa,
        golsFora,
        classificado: isPredictingDraw ? (classificado || null) : null,
      })
      toast.success('Palpite salvo')
    } catch {
      toast.error('Não foi possível salvar o palpite')
    } finally {
      setIsSaving(false)
    }
  }

  const resultIsDraw = hasLiveScore && match.golsCasa === match.golsFora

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
            <TeamBadge escudo={match.timeCasa.escudo} />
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

        {/* Select de pênaltis — visual melhorado */}
        {!hasLiveScore && !locked && isPredictingDraw && (
          <div className={styles.penaltyBox}>
            <div className={styles.penaltyHeader}>
              <span className={styles.penaltyIcon} aria-hidden="true">🥅</span>
              <p className={styles.penaltyHint}>
                Empate vai para os pênaltis — quem vence?
              </p>
            </div>
            <div className={styles.penaltyOptions}>
              <button
                type="button"
                className={clsx(styles.penaltyOption, classificado === 'timeCasa' && styles.penaltyOptionActive)}
                onClick={() => setClassificado('timeCasa')}
              >
                <TeamBadge escudo={match.timeCasa.escudo} />
                <span>{match.timeCasa.sigla}</span>
              </button>
              <button
                type="button"
                className={clsx(styles.penaltyOption, classificado === 'timeFora' && styles.penaltyOptionActive)}
                onClick={() => setClassificado('timeFora')}
              >
                <TeamBadge escudo={match.timeFora.escudo} />
                <span>{match.timeFora.sigla}</span>
              </button>
            </div>
          </div>
        )}

        {/* Palpite salvo + pontos */}
        {hasLiveScore && prediction && (
          <div className={styles.predictionResult}>
            <span className={styles.predictionLabel}>
              Seu palpite: <strong>{prediction.golsCasa} x {prediction.golsFora}</strong>
              {prediction.classificado && (
                <span className={styles.penaltyChoice}>
                  {' '}(pênaltis: {prediction.classificado === 'timeCasa' ? match.timeCasa.sigla : match.timeFora.sigla})
                </span>
              )}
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

        {/* Resultado oficial dos pênaltis — aparece quando o jogo encerra empatado */}
        {match.encerrado && resultIsDraw && match.classificado && (
          <div className={styles.penaltyResult}>
            <span aria-hidden="true">🥅</span>
            <span>
              Venceu nos pênaltis: <strong>{match.classificado === 'timeCasa' ? match.timeCasa.nome : match.timeFora.nome}</strong>
            </span>
          </div>
        )}

        {hasLiveScore && !prediction && (
          <p className={styles.noPrediction}>Você não fez palpite para este jogo.</p>
        )}

        {/* Botão salvar — sempre visível e habilitado até o jogo começar */}
        {!timeLocked && bolaoOpen && (
          <Button fullWidth onClick={handleSave} isLoading={isSaving} disabled={!canSave}>
            {hasSaved ? 'Atualizar Palpite' : 'Salvar Palpite'}
          </Button>
        )}

        {/* Ver palpites de todos — só após início da partida */}
        {predictionsVisible ? (
          <button className={styles.allPredictionsBtn} onClick={() => setShowAllPredictions(true)}>
            Ver Palpites de Todos
          </button>
        ) : (
          <p className={styles.hiddenNotice}>
            👁 Os palpites de todos ficam visíveis quando a partida começar.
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
