import { onDocumentUpdated } from 'firebase-functions/v2/firestore'
import { logger } from 'firebase-functions/v2'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { calculateMatchPoints, POINTS_EXACT_SCORE, POINTS_CORRECT_WINNER, POINTS_PENALTIES } from './scoring'
import type { Match, Prediction } from './types'

export const processMatchResult = onDocumentUpdated(
  'matches/{matchId}',
  async (event) => {
    const before = event.data?.before.data() as Match | undefined
    const after  = event.data?.after.data() as Match | undefined
    const matchId = event.params.matchId

    if (!after) return
    const db = getFirestore()

    // Reabertura — reverte pontos
    const wasJustReopened = before?.encerrado === true && after.encerrado === false
    if (wasJustReopened) {
      const predictionsSnap = await db.collection('predictions').where('matchId', '==', matchId).get()
      if (predictionsSnap.empty) return

      const batch = db.batch()
      for (const docSnap of predictionsSnap.docs) {
        const prediction = docSnap.data() as Prediction
        const previousPontos = prediction.pontos ?? 0
        if (previousPontos === 0) continue

        const wasExact     = previousPontos === POINTS_EXACT_SCORE
        const wasWinner    = previousPontos === POINTS_CORRECT_WINNER
        const wasPenalties = previousPontos === POINTS_PENALTIES && prediction.classificado != null

        batch.update(docSnap.ref, { pontos: 0, updatedAt: FieldValue.serverTimestamp() })

        const userUpdate: Record<string, unknown> = {
          pontuacaoTotal: FieldValue.increment(-previousPontos),
        }
        if (wasExact)     userUpdate.exactScores     = FieldValue.increment(-1)
        if (wasWinner)    userUpdate.correctWinners  = FieldValue.increment(-1)
        if (wasPenalties) userUpdate.drawAdvances    = FieldValue.increment(-1)

        batch.update(db.collection('users').doc(prediction.userId), userUpdate)
      }
      await batch.commit()
      logger.info(`processMatchResult (reopen): pontos revertidos — ${matchId}.`)
      return
    }

    if (!after.encerrado) return

    const golsCasa = Number(after.golsCasa)
    const golsFora = Number(after.golsFora)

    if (after.golsCasa == null || after.golsFora == null || isNaN(golsCasa) || isNaN(golsFora)) {
      logger.warn(`processMatchResult: match ${matchId} sem placar válido.`)
      return
    }

    const isDrawResult = golsCasa === golsFora
    if (isDrawResult && !after.classificado) {
      logger.warn(`processMatchResult: empate sem vencedor nos pênaltis definido — ${matchId}.`)
      return
    }

    const predictionsSnap = await db.collection('predictions').where('matchId', '==', matchId).get()
    if (predictionsSnap.empty) return

    const result = { golsCasa, golsFora, classificado: after.classificado ?? null }
    const batch = db.batch()

    for (const docSnap of predictionsSnap.docs) {
      const prediction = docSnap.data() as Prediction
      const previousPontos = prediction.pontos ?? 0
      const newPontos = calculateMatchPoints(
        {
          golsCasa: Number(prediction.golsCasa),
          golsFora: Number(prediction.golsFora),
          classificado: prediction.classificado ?? null,
        },
        result
      )
      const delta = newPontos - previousPontos

      batch.update(docSnap.ref, { pontos: newPontos, updatedAt: FieldValue.serverTimestamp() })

      if (delta !== 0) {
        const wasExact     = previousPontos === POINTS_EXACT_SCORE
        const isExact      = newPontos      === POINTS_EXACT_SCORE && !prediction.classificado
        const wasWinner    = previousPontos === POINTS_CORRECT_WINNER
        const isWinner     = newPontos      === POINTS_CORRECT_WINNER
        const wasPenalties = previousPontos === POINTS_PENALTIES && prediction.classificado != null
        const isPenalties  = newPontos      === POINTS_PENALTIES && prediction.classificado != null

        const userUpdate: Record<string, unknown> = {
          pontuacaoTotal: FieldValue.increment(delta),
        }
        const exactDelta     = (isExact     ? 1 : 0) - (wasExact     ? 1 : 0)
        const winnerDelta    = (isWinner    ? 1 : 0) - (wasWinner    ? 1 : 0)
        const penaltiesDelta = (isPenalties ? 1 : 0) - (wasPenalties ? 1 : 0)

        if (exactDelta     !== 0) userUpdate.exactScores    = FieldValue.increment(exactDelta)
        if (winnerDelta    !== 0) userUpdate.correctWinners = FieldValue.increment(winnerDelta)
        if (penaltiesDelta !== 0) userUpdate.drawAdvances   = FieldValue.increment(penaltiesDelta)

        batch.update(db.collection('users').doc(prediction.userId), userUpdate)
      }
    }

    await batch.commit()
    logger.info(`processMatchResult: ${predictionsSnap.size} palpite(s) — ${matchId} ${golsCasa}x${golsFora}`)
  }
)
