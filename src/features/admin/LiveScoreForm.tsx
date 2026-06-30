import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui'
import { ScoreInput } from '@/components/shared'
import { updateLiveScore } from '@/lib/adminService'
import { toast } from '@/store/toastStore'
import type { Match } from '@/types'
import styles from './LiveScoreForm.module.css'

interface LiveScoreFormProps {
  match: Match
  onClose: () => void
}

export function LiveScoreForm({ match, onClose }: LiveScoreFormProps) {
  const [golsCasa, setGolsCasa] = useState<number>(match.golsCasa ?? 0)
  const [golsFora, setGolsFora] = useState<number>(match.golsFora ?? 0)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    try {
      await updateLiveScore(match.id, golsCasa, golsFora)
      toast.success('Placar atualizado')
      onClose()
    } catch {
      toast.error('Erro ao atualizar placar')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3 className={styles.title}>Placar ao vivo</h3>
      <p className={styles.subtitle}>
        {match.timeCasa.nome} x {match.timeFora.nome}
      </p>
      <p className={styles.info}>
        Atualiza o placar em tempo real sem encerrar a partida.
      </p>

      <div className={styles.scoreRow}>
        <div className={styles.team}>
          <span className={styles.escudo}>{match.timeCasa.escudo}</span>
          <span className={styles.sigla}>{match.timeCasa.sigla}</span>
          <ScoreInput
            value={golsCasa}
            onChange={setGolsCasa}
            label={`Gols do ${match.timeCasa.nome}`}
          />
        </div>
        <span className={styles.vs}>x</span>
        <div className={styles.team}>
          <span className={styles.escudo}>{match.timeFora.escudo}</span>
          <span className={styles.sigla}>{match.timeFora.sigla}</span>
          <ScoreInput
            value={golsFora}
            onChange={setGolsFora}
            label={`Gols do ${match.timeFora.nome}`}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Atualizar
        </Button>
      </div>
    </form>
  )
}
