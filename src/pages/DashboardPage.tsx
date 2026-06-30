import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'
import { StatCard, GameRow, OpeningNotice, PrizeBanner, PixReminderBanner, NotificationPrompt, InstallBanner } from '@/components/shared'
import { useAuth } from '@/features/auth'
import { useRanking } from '@/hooks/useRanking'
import { useMatches } from '@/hooks/useMatches'
import { usePredictions } from '@/hooks/usePredictions'
import { useTournamentPrediction } from '@/hooks/useTournamentPrediction'
import { isTournamentLocked } from '@/config/tournament'
import { isPast } from '@/utils/date'
import styles from './DashboardPage.module.css'

const UPCOMING_LIMIT = 3

export function DashboardPage() {
  const { appUser, firebaseUser } = useAuth()
  const { ranking, isLoading: isRankingLoading } = useRanking()
  const { matches, isLoading: isMatchesLoading } = useMatches()
  const { predictionsByMatch, isLoading: isPredictionsLoading } = usePredictions()
  const { prediction: tournamentPred, isLoading: isTournamentLoading } = useTournamentPrediction()

  const myPosition = useMemo(
    () => ranking.find((r) => r.uid === firebaseUser?.uid)?.position,
    [ranking, firebaseUser]
  )

  const upcomingMatches = useMemo(
    () => matches.filter((m) => !m.encerrado && !isPast(m.dataHora)).slice(0, UPCOMING_LIMIT),
    [matches]
  )

  const predictionsCount = Object.keys(predictionsByMatch).length
  const tournamentLocked = isTournamentLocked()
  const hasTournamentPred = !!tournamentPred
  const showTournamentNotice = !isTournamentLoading && !tournamentLocked && !hasTournamentPred

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          Olá, {appUser?.nome?.split(' ')[0] ?? 'jogador'} 👋
        </h1>
        <p className={styles.description}>Confira seu desempenho no Bolão Copa 2026.</p>
      </header>

      <InstallBanner />
      <NotificationPrompt />
      <PixReminderBanner />
      <OpeningNotice />

      {/* Aviso palpite especial não feito */}
      {showTournamentNotice && (
        <Link to="/palpite-copa" className={styles.tournamentNotice}>
          <span className={styles.tournamentNoticeIcon} aria-hidden="true">🎯</span>
          <div className={styles.tournamentNoticeContent}>
            <strong>Você ainda não fez seu Palpite Especial!</strong>
            <p>
              Acerte o campeão, vice e artilheiro e ganhe até{' '}
              <strong>70 pontos extras</strong> — pode valer o prêmio em Pix!
              Você pode alterar quantas vezes quiser até <strong>18/07</strong>.
            </p>
          </div>
          <span className={styles.tournamentNoticeArrow} aria-hidden="true">›</span>
        </Link>
      )}

      <PrizeBanner />

      <div className={styles.statsGrid}>
        <StatCard icon="🏆" label="Minha Pontuação" value={appUser?.pontuacaoTotal ?? 0} isLoading={!appUser} />
        <StatCard icon="📊" label="Minha Posição" value={myPosition ? `${myPosition}º` : '—'} isLoading={isRankingLoading} />
        <StatCard icon="🎯" label="Palpites Realizados" value={predictionsCount} isLoading={isPredictionsLoading} />
        <StatCard icon="📅" label="Próximos Jogos" value={upcomingMatches.length} isLoading={isMatchesLoading} />
      </div>

      <Card>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Próximos jogos</h2>
          <Link to="/jogos" className={styles.sectionLink}>Ver todos</Link>
        </div>
        {isMatchesLoading && <p className={styles.emptyText}>Carregando...</p>}
        {!isMatchesLoading && upcomingMatches.length === 0 && (
          <p className={styles.emptyText}>Nenhum jogo agendado por enquanto.</p>
        )}
        {!isMatchesLoading && upcomingMatches.length > 0 && (
          <div className={styles.gamesList}>
            {upcomingMatches.map((match) => <GameRow key={match.id} match={match} />)}
          </div>
        )}
      </Card>
    </div>
  )
}
