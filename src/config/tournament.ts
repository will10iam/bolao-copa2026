/**
 * Data de início da Copa — após esta data, o Palpite Especial fica bloqueado.
 * 18/07/2026 = um dia antes da final da Copa 2026.
 */
export const TOURNAMENT_START_DATE = new Date('2026-07-07T00:00:00-03:00')

export function isTournamentLocked(now: Date = new Date()): boolean {
  return now.getTime() >= TOURNAMENT_START_DATE.getTime()
}
