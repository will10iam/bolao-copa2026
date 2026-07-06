export const POINTS_EXACT_SCORE    = 10
export const POINTS_CORRECT_WINNER = 5
export const POINTS_PENALTIES      = 10

type Outcome = 'casa' | 'fora' | 'empate'

function outcome(g1: number, g2: number): Outcome {
  if (g1 > g2) return 'casa'
  if (g1 < g2) return 'fora'
  return 'empate'
}

interface PredInput {
  golsCasa: number
  golsFora: number
  classificado?: 'timeCasa' | 'timeFora' | null
}

interface ResInput {
  golsCasa: number
  golsFora: number
  classificado?: 'timeCasa' | 'timeFora' | null
}

export function calculateMatchPoints(pred: PredInput, result: ResInput): number {
  const predOutcome   = outcome(pred.golsCasa, pred.golsFora)
  const resultOutcome = outcome(result.golsCasa, result.golsFora)

  if (pred.golsCasa === result.golsCasa && pred.golsFora === result.golsFora) {
    return POINTS_EXACT_SCORE
  }

  if (resultOutcome === 'empate') {
    if (predOutcome === 'empate') {
      if (pred.classificado && result.classificado && pred.classificado === result.classificado) {
        return POINTS_PENALTIES
      }
      return 0
    }
    return 0
  }

  if (predOutcome === resultOutcome) return POINTS_CORRECT_WINNER

  return 0
}

export function calculateTournamentBonus(
  prediction: { campeao: string; viceCampeao: string; artilheiro: string },
  result:     { campeao: string; viceCampeao: string; artilheiro: string }
): number {
  let bonus = 0
  if (normalize(prediction.campeao)    === normalize(result.campeao))    bonus += 30
  if (normalize(prediction.viceCampeao)=== normalize(result.viceCampeao))bonus += 20
  if (normalize(prediction.artilheiro) === normalize(result.artilheiro)) bonus += 20
  return bonus
}

function normalize(v: string): string {
  return v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}
