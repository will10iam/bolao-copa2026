import { useState, type FormEvent } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { createMatch, updateMatch, type MatchFormData } from '@/lib/adminService'
import { toast } from '@/store/toastStore'
import type { Match } from '@/types'
import styles from './MatchForm.module.css'

const FASES = [
  'Fase de Grupos',
  'Grupo A', 'Grupo B', 'Grupo C', 'Grupo D',
  'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H',
  'Oitavas de Final',
  'Quartas de Final',
  'Semifinal',
  'Disputa 3º Lugar',
  'Final',
]

interface MatchFormProps {
  match?: Match
  onSuccess: () => void
  onCancel: () => void
}

function toDatetimeLocal(timestamp: { toDate: () => Date } | Date | undefined): string {
  if (!timestamp) return ''
  const date = 'toDate' in timestamp ? timestamp.toDate() : timestamp
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export function MatchForm({ match, onSuccess, onCancel }: MatchFormProps) {
  const isEditing = !!match

  const [form, setForm] = useState<MatchFormData>({
    fase: match?.fase ?? 'Grupo A',
    dataHora: toDatetimeLocal(match?.dataHora),
    timeCasaNome: match?.timeCasa.nome ?? '',
    timeCasaSigla: match?.timeCasa.sigla ?? '',
    timeCasaEscudo: match?.timeCasa.escudo ?? '',
    timeForaNome: match?.timeFora.nome ?? '',
    timeForaSigla: match?.timeFora.sigla ?? '',
    timeForaEscudo: match?.timeFora.escudo ?? '',
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function setField(key: keyof MatchFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!form.dataHora) { setError('Informe a data e hora do jogo.'); return }
    if (!form.timeCasaNome || !form.timeCasaSigla) { setError('Preencha os dados do time da casa.'); return }
    if (!form.timeForaNome || !form.timeForaSigla) { setError('Preencha os dados do time visitante.'); return }
    if (form.timeCasaNome === form.timeForaNome) { setError('Os times não podem ser iguais.'); return }

    setIsLoading(true)
    try {
      if (isEditing) {
        await updateMatch(match.id, form)
        toast.success('Jogo atualizado')
      } else {
        await createMatch(form)
        toast.success('Jogo criado')
      }
      onSuccess()
    } catch {
      toast.error('Erro ao salvar o jogo')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3 className={styles.title}>{isEditing ? 'Editar Jogo' : 'Novo Jogo'}</h3>

      <div className={styles.row}>
        <Select
          label="Fase"
          value={form.fase}
          onChange={(e) => setField('fase', e.target.value)}
        >
          {FASES.map((f) => <option key={f} value={f}>{f}</option>)}
        </Select>

        <Input
          type="datetime-local"
          label="Data e Hora"
          value={form.dataHora}
          onChange={(e) => setField('dataHora', e.target.value)}
          required
        />
      </div>

      <div className={styles.teamsGrid}>
        <div className={styles.teamGroup}>
          <p className={styles.teamLabel}>Time da Casa</p>
          <Input
            label="Nome"
            placeholder="Brasil"
            value={form.timeCasaNome}
            onChange={(e) => setField('timeCasaNome', e.target.value)}
            required
          />
          <Input
            label="Sigla (3 letras)"
            placeholder="BRA"
            maxLength={3}
            value={form.timeCasaSigla}
            onChange={(e) => setField('timeCasaSigla', e.target.value.toUpperCase())}
            required
          />
          <Input
            label="Escudo (emoji ou URL)"
            placeholder="🇧🇷"
            value={form.timeCasaEscudo}
            onChange={(e) => setField('timeCasaEscudo', e.target.value)}
          />
        </div>

        <div className={styles.teamGroup}>
          <p className={styles.teamLabel}>Time Visitante</p>
          <Input
            label="Nome"
            placeholder="Argentina"
            value={form.timeForaNome}
            onChange={(e) => setField('timeForaNome', e.target.value)}
            required
          />
          <Input
            label="Sigla (3 letras)"
            placeholder="ARG"
            maxLength={3}
            value={form.timeForaSigla}
            onChange={(e) => setField('timeForaSigla', e.target.value.toUpperCase())}
            required
          />
          <Input
            label="Escudo (emoji ou URL)"
            placeholder="🇦🇷"
            value={form.timeForaEscudo}
            onChange={(e) => setField('timeForaEscudo', e.target.value)}
          />
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {isEditing ? 'Salvar alterações' : 'Criar jogo'}
        </Button>
      </div>
    </form>
  )
}
