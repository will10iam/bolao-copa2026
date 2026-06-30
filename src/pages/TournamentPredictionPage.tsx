import { useEffect, useState, type FormEvent } from 'react'
import { Button, Card, Input, Select } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { useAuth } from '@/features/auth'
import { useTeams } from '@/hooks/useTeams'
import { useTournamentPrediction } from '@/hooks/useTournamentPrediction'
import { saveTournamentPrediction } from '@/lib/tournamentService'
import { isTournamentLocked, TOURNAMENT_START_DATE } from '@/config/tournament'
import { formatMatchDateTime } from '@/utils/date'
import { toast } from '@/store/toastStore'
import styles from './TournamentPredictionPage.module.css'

export function TournamentPredictionPage() {
  const { firebaseUser } = useAuth()
  const { teams, isLoading: isTeamsLoading } = useTeams()
  const { prediction, isLoading: isPredictionLoading } = useTournamentPrediction()

  const locked = isTournamentLocked()

  const [campeao, setCampeao] = useState('')
  const [viceCampeao, setViceCampeao] = useState('')
  const [artilheiro, setArtilheiro] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (prediction) {
      setCampeao(prediction.campeao)
      setViceCampeao(prediction.viceCampeao)
      setArtilheiro(prediction.artilheiro)
    }
  }, [prediction])

  const hasSaved = !!prediction
  const hasChanges =
    !hasSaved ||
    campeao !== prediction?.campeao ||
    viceCampeao !== prediction?.viceCampeao ||
    artilheiro !== prediction?.artilheiro

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!campeao || !viceCampeao) {
      setError('Selecione campeão e vice-campeão.')
      return
    }
    if (campeao === viceCampeao) {
      setError('Campeão e vice-campeão devem ser diferentes.')
      return
    }
    if (!artilheiro.trim()) {
      setError('Informe o nome do artilheiro.')
      return
    }
    if (!firebaseUser) return

    setIsSaving(true)
    try {
      await saveTournamentPrediction({
        userId: firebaseUser.uid,
        campeao,
        viceCampeao,
        artilheiro: artilheiro.trim(),
      })
      toast.success('Palpite salvo')
    } catch {
      toast.error('Não foi possível salvar o palpite')
    } finally {
      setIsSaving(false)
    }
  }

  const isLoading = isTeamsLoading || isPredictionLoading

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>Palpite Copa</h1>
          {!locked && hasSaved && !hasChanges && <StatusBadge variant="saved" />}
          {locked && <StatusBadge variant="closed" />}
        </div>
        <p className={styles.description}>
          Escolha o campeão, o vice-campeão e o artilheiro do torneio. Vale 30, 20 e 20
          pontos respectivamente.
        </p>
      </header>

      {locked && (
        <Card className={styles.lockedNotice}>
          <span aria-hidden="true">🔒</span>
          <span>
            O palpite especial encerrou em {formatMatchDateTime(TOURNAMENT_START_DATE)} e não
            pode mais ser alterado.
          </span>
        </Card>
      )}

      <Card>
        <form className={styles.form} onSubmit={handleSubmit}>
          {teams.length === 0 && !isTeamsLoading ? (
            <p className={styles.emptyText}>
              Nenhuma seleção disponível ainda — aguarde o cadastro dos jogos pelo
              administrador.
            </p>
          ) : (
            <>
              <Select
                label="Campeão"
                value={campeao}
                onChange={(e) => setCampeao(e.target.value)}
                disabled={locked || isLoading}
                required
              >
                <option value="">Selecione...</option>
                {teams.map((team) => (
                  <option key={team} value={team}>
                    {team}
                  </option>
                ))}
              </Select>

              <Select
                label="Vice-campeão"
                value={viceCampeao}
                onChange={(e) => setViceCampeao(e.target.value)}
                disabled={locked || isLoading}
                required
              >
                <option value="">Selecione...</option>
                {teams.map((team) => (
                  <option key={team} value={team}>
                    {team}
                  </option>
                ))}
              </Select>

              <Input
                label="Artilheiro"
                placeholder="Nome do jogador"
                value={artilheiro}
                onChange={(e) => setArtilheiro(e.target.value)}
                disabled={locked || isLoading}
                error={error ?? undefined}
                required
              />

              {!locked && (
                <Button type="submit" fullWidth isLoading={isSaving} disabled={!hasChanges}>
                  Salvar Palpite
                </Button>
              )}
            </>
          )}
        </form>
      </Card>
    </div>
  )
}
