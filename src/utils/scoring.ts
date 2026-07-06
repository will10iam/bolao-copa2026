/**
 * Regras de pontuação (fases eliminatórias):
 *
 * - Placar final exato (já incluindo prorrogação, se houve): 10 pts
 * - Errou o placar mas acertou o vencedor: 5 pts
 * - Apostou empate (= "vai pra pênaltis") e acertou quem vence nos
 *   pênaltis: 10 pts
 * - Apostou empate e errou quem vence nos pênaltis: 0 pts
 * - Errou o vencedor: 0 pts
 */

export const POINTS_EXACT  = 10
export const POINTS_WINNER = 5
export const POINTS_PENALTIES = 10

type Outcome = 'casa' | 'fora' | 'empate'

function outcome(golsCasa: number, golsFora: number): Outcome {
  if (golsCasa > golsFora) return 'casa'
  if (golsCasa < golsFora) return 'fora'
  return 'empate'
}

interface PredictionInput {
  golsCasa: number
  golsFora: number
  classificado?: 'timeCasa' | 'timeFora' | null
}

interface ResultInput {
  golsCasa: number
  golsFora: number
  classificado?: 'timeCasa' | 'timeFora' | null
}

export function calculateMatchPoints(
  prediction: PredictionInput,
  result: ResultInput
): number {
  const predOutcome   = outcome(prediction.golsCasa, prediction.golsFora)
  const resultOutcome = outcome(result.golsCasa, result.golsFora)

  // Placar final exato
  if (
    prediction.golsCasa === result.golsCasa &&
    prediction.golsFora === result.golsFora
  ) {
    return POINTS_EXACT
  }

  // Jogo terminou empatado no placar final → foi para os pênaltis
  if (resultOutcome === 'empate') {
    if (predOutcome === 'empate') {
      if (
        prediction.classificado &&
        result.classificado &&
        prediction.classificado === result.classificado
      ) {
        return POINTS_PENALTIES
      }
      return 0
    }
    return 0
  }

  // Acertou o vencedor mas errou o placar
  if (predOutcome === resultOutcome) {
    return POINTS_WINNER
  }

  return 0
}
