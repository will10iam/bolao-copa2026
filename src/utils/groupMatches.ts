import type { Match } from '@/types'

export interface DayGroup {
  date: string        // "2026-06-11"
  label: string       // "11/06/2026 — Quarta-feira"
  matches: Match[]
}

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

function toLocalDateKey(match: Match): string {
  const date = match.dataHora.toDate()
  // Usa horário de Brasília (UTC-3)
  const brt = new Date(date.getTime() - 3 * 60 * 60 * 1000)
  return brt.toISOString().slice(0, 10)
}

function dayLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday = WEEKDAYS[date.getDay()]
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year} — ${weekday}`
}

/** Ordena por fase (grupo alfabético) depois por hora */
function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    const faseCompare = a.fase.localeCompare(b.fase, 'pt-BR')
    if (faseCompare !== 0) return faseCompare
    return a.dataHora.toDate().getTime() - b.dataHora.toDate().getTime()
  })
}

export function groupMatchesByDay(matches: Match[]): DayGroup[] {
  const map = new Map<string, Match[]>()

  for (const match of matches) {
    const key = toLocalDateKey(match)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(match)
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayMatches]) => ({
      date,
      label: dayLabel(date),
      matches: sortMatches(dayMatches),
    }))
}
