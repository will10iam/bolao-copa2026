import { initializeApp } from 'firebase-admin/app'

initializeApp()

export { processMatchResult } from './processMatchResult'
export { processTournamentResult } from './processTournamentResult'
export { autoCloseMatches } from './autoCloseMatches'
export { recalcularPontos } from './recalcularPontos'
export {
  notifyDayStart,
  notifyMissingPredictions,
  notifyMatchResult,
  notifyDayEnd,
} from './notifications'
