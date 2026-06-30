/**
 * Data de abertura oficial do bolão para palpites.
 * Antes desta data, palpites ficam bloqueados e um aviso é exibido.
 */
export const BOLAO_OPEN_DATE = new Date('2026-06-18T00:00:00-03:00')

export function isBolaoOpen(now: Date = new Date()): boolean {
  return now.getTime() >= BOLAO_OPEN_DATE.getTime()
}
