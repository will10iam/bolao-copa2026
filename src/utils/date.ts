import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Timestamp } from 'firebase/firestore'

/** Converte Timestamp do Firestore (ou Date) para Date. */
export function toDate(value: Timestamp | Date): Date {
  return value instanceof Date ? value : value.toDate()
}

/** Formata como "15/06/2026 - 16:00", conforme DESIGN.md. */
export function formatMatchDateTime(value: Timestamp | Date): string {
  return format(toDate(value), "dd/MM/yyyy '-' HH:mm", { locale: ptBR })
}

/** Retorna true se a data já passou (jogo iniciado/encerrado por horário). */
export function isPast(value: Timestamp | Date): boolean {
  return toDate(value).getTime() <= Date.now()
}
