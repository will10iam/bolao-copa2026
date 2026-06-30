/**
 * Regras de pontuação — PRD.md > Regras de Pontuação
 */

// --- Jogos ---
export const POINTS_EXACT_SCORE = 10
export const POINTS_CORRECT_WINNER = 5
export const POINTS_WRONG = 0

// --- Palpite Especial ---
export const POINTS_CHAMPION = 30
export const POINTS_RUNNER_UP = 20
export const POINTS_TOP_SCORER = 20

/** Resultado de uma partida: 'casa' | 'fora' | 'empate'. */
type MatchOutcome = 'casa' | 'fora' | 'empate'

function outcomeOf(golsCasa: number, golsFora: number): MatchOutcome {
  if (golsCasa > golsFora) return 'casa'
  if (golsCasa < golsFora) return 'fora'
  return 'empate'
}

/**
 * Calcula os pontos de um palpite de jogo comparado ao resultado real.
 *
 * - Placar exato: 10 pontos
 * - Acertou o vencedor (ou empate): 5 pontos
 * - Errou: 0 pontos
 */
export function calculateMatchPoints(
  prediction: { golsCasa: number; golsFora: number },
  result: { golsCasa: number; golsFora: number }
): number {
  if (prediction.golsCasa === result.golsCasa && prediction.golsFora === result.golsFora) {
    return POINTS_EXACT_SCORE
  }

  const predictedOutcome = outcomeOf(prediction.golsCasa, prediction.golsFora)
  const actualOutcome = outcomeOf(result.golsCasa, result.golsFora)

  if (predictedOutcome === actualOutcome) {
    return POINTS_CORRECT_WINNER
  }

  return POINTS_WRONG
}

/**
 * Calcula o bônus do Palpite Especial comparado ao resultado oficial do torneio.
 *
 * - Campeão correto: 30 pontos
 * - Vice-campeão correto: 20 pontos
 * - Artilheiro correto: 20 pontos
 *
 * A comparação de nomes é feita de forma normalizada (case/acentos/espaços)
 * para tolerar pequenas diferenças de digitação.
 */
export function calculateTournamentBonus(
  prediction: { campeao: string; viceCampeao: string; artilheiro: string },
  result: { campeao: string; viceCampeao: string; artilheiro: string }
): number {
  let bonus = 0

  if (normalize(prediction.campeao) === normalize(result.campeao)) {
    bonus += POINTS_CHAMPION
  }
  if (normalize(prediction.viceCampeao) === normalize(result.viceCampeao)) {
    bonus += POINTS_RUNNER_UP
  }
  if (normalize(prediction.artilheiro) === normalize(result.artilheiro)) {
    bonus += POINTS_TOP_SCORER
  }

  return bonus
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}
