import { useState, type FormEvent } from 'react'
import { Button, Select } from '@/components/ui'
import { ScoreInput, TeamBadge } from '@/components/shared'
import { setMatchResult } from '@/lib/adminService'
import { toast } from '@/store/toastStore'
import type { Match, Classificado } from '@/types'
import styles from './ResultForm.module.css'

interface ResultFormProps {
  match: Match
  onSuccess: () => void
  onCancel: () => void
}

export function ResultForm({ match, onSuccess, onCancel }: ResultFormProps) {
  const [golsCasa, setGolsCasa] = useState<number>(match.golsCasa ?? 0)
  const [golsFora, setGolsFora] = useState<number>(match.golsFora ?? 0)
  const [classificado, setClassificado] = useState<Classificado | ''>(match.classificado ?? '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const isDraw = golsCasa === golsFora

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (isDraw && !classificado) {
      setError('Selecione quem venceu nos pênaltis.')
      return
    }

    setIsLoading(true)
    try {
      await setMatchResult(match.id, {
        golsCasa,
        golsFora,
        classificado: isDraw ? (classificado || null) : null,
      })
      toast.success('Resultado salvo — pontos sendo calculados...')
      onSuccess()
    } catch {
      toast.error('Erro ao salvar resultado')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3 className={styles.title}>Inserir Resultado</h3>
      <p className={styles.matchName}>{match.timeCasa.nome} x {match.timeFora.nome}</p>
      <p className={styles.hint}>
        Informe o placar FINAL da partida (já incluindo prorrogação, se houver).
      </p>

      <div className={styles.scoreRow}>
        <div className={styles.team}>
          <TeamBadge escudo={match.timeCasa.escudo} />
          <span className={styles.sigla}>{match.timeCasa.sigla}</span>
          <ScoreInput value={golsCasa} onChange={setGolsCasa} label={`Gols do ${match.timeCasa.nome}`} />
        </div>
        <span className={styles.vs}>x</span>
        <div className={styles.team}>
          <TeamBadge escudo={match.timeFora.escudo}/>
          <span className={styles.sigla}>{match.timeFora.sigla}</span>
          <ScoreInput value={golsFora} onChange={setGolsFora} label={`Gols do ${match.timeFora.nome}`} />
        </div>
      </div>

      {isDraw && (
        <div className={styles.penaltyBox}>
          <p className={styles.penaltyLabel}>⚽ Placar empatado — quem venceu nos pênaltis?</p>
          <Select
            value={classificado}
            onChange={(e) => setClassificado(e.target.value as Classificado)}
            error={error || undefined}
          >
            <option value="">Selecione...</option>
            <option value="timeCasa">{match.timeCasa.nome}</option>
            <option value="timeFora">{match.timeFora.nome}</option>
          </Select>
        </div>
      )}

      <p className={styles.warning}>
        ⚠️ Ao salvar, a partida será encerrada e os pontos calculados automaticamente.
      </p>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" isLoading={isLoading}>Encerrar e salvar</Button>
      </div>
    </form>
  )
}
