import { onDocumentWritten } from 'firebase-functions/v2/firestore'
import { logger } from 'firebase-functions/v2'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { calculateTournamentBonus } from './scoring'
import type { TournamentPrediction, TournamentResult } from './types'

/** ID fixo do documento único de resultado do torneio. */
export const TOURNAMENT_RESULT_DOC_ID = 'main'

/**
 * Dispara quando `tournament_result/main` é criado ou atualizado.
 *
 * Quando `encerrado === true`, calcula o bônus do Palpite Especial
 * (campeão/vice/artilheiro) para cada usuário em `tournament_predictions`
 * e aplica a diferença em `users.pontuacaoTotal`.
 *
 * Idempotente: o bônus aplicado é guardado em
 * `tournament_predictions/{uid}.pontosBonus`, e apenas a diferença
 * (delta) entre o novo bônus e o anterior é somada — reprocessar o
 * mesmo resultado (ou corrigir o resultado oficial) não distorce a
 * pontuação total.
 */
export const processTournamentResult = onDocumentWritten(
  `tournament_result/{docId}`,
  async (event) => {
    if (event.params.docId !== TOURNAMENT_RESULT_DOC_ID) return

    const after = event.data?.after.data() as TournamentResult | undefined
    if (!after?.encerrado) return

    const db = getFirestore()
    const result = {
      campeao: after.campeao,
      viceCampeao: after.viceCampeao,
      artilheiro: after.artilheiro,
    }

    const predictionsSnap = await db.collection('tournament_predictions').get()

    if (predictionsSnap.empty) {
      logger.info('processTournamentResult: nenhum palpite especial registrado.')
      return
    }

    const batch = db.batch()

    for (const docSnap of predictionsSnap.docs) {
      const prediction = docSnap.data() as TournamentPrediction & { pontosBonus?: number }
      const previousBonus = prediction.pontosBonus ?? 0
      const newBonus = calculateTournamentBonus(
        {
          campeao: prediction.campeao,
          viceCampeao: prediction.viceCampeao,
          artilheiro: prediction.artilheiro,
        },
        result
      )
      const delta = newBonus - previousBonus

      batch.update(docSnap.ref, { pontosBonus: newBonus })

      if (delta !== 0) {
        const userRef = db.collection('users').doc(docSnap.id)
        batch.update(userRef, {
          pontuacaoTotal: FieldValue.increment(delta),
        })
      }
    }

    await batch.commit()

    logger.info(
      `processTournamentResult: ${predictionsSnap.size} palpite(s) especial(is) processado(s).`
    )
  }
)
