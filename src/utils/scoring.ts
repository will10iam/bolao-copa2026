const POINTS_EXACT = 10
const POINTS_WINNER = 5

type Outcome = 'casa' | 'fora' | 'empate'

function outcome(golsCasa: number, golsFora: number): Outcome {
  if (golsCasa > golsFora) return 'casa'
  if (golsCasa < golsFora) return 'fora'
  return 'empate'
}

export function calculateMatchPoints(
  prediction: { golsCasa: number; golsFora: number },
  result: { golsCasa: number; golsFora: number }
): number {
  if (prediction.golsCasa === result.golsCasa && prediction.golsFora === result.golsFora) {
    return POINTS_EXACT
  }
  if (outcome(prediction.golsCasa, prediction.golsFora) === outcome(result.golsCasa, result.golsFora)) {
    return POINTS_WINNER
  }
  return 0
}
