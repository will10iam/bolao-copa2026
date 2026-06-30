import { onSchedule } from 'firebase-functions/v2/scheduler'
import { logger } from 'firebase-functions/v2'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

const MATCH_DURATION_MS = 2 * 60 * 60 * 1000 // 2 horas em ms

/**
 * Roda a cada 30 minutos e encerra automaticamente as partidas cujo
 * horário de início + 2 horas já passou e ainda não foram encerradas.
 *
 * O encerramento dispara automaticamente a Cloud Function
 * `processMatchResult`, que calcula os pontos dos palpites.
 *
 * Nota: se `golsCasa` ou `golsFora` forem null quando a função rodar,
 * a partida é encerrada com placar 0x0 — o admin pode corrigir depois
 * via painel, o que dispara o recálculo.
 */
export const autoCloseMatches = onSchedule(
  {
    schedule: 'every 30 minutes',
    region: 'southamerica-east1',
    timeZone: 'America/Sao_Paulo',
  },
  async () => {
    const db = getFirestore()
    const now = Date.now()
    const cutoff = Timestamp.fromMillis(now - MATCH_DURATION_MS)

    // Busca jogos não encerrados cujo horário já passou há mais de 2 horas
    const snap = await db
      .collection('matches')
      .where('encerrado', '==', false)
      .where('dataHora', '<=', cutoff)
      .get()

    if (snap.empty) {
      logger.info('autoCloseMatches: nenhuma partida para encerrar.')
      return
    }

    const batch = db.batch()

    for (const docSnap of snap.docs) {
      const data = docSnap.data()

      batch.update(docSnap.ref, {
        // Garante placar 0x0 se o admin não atualizou
        golsCasa: data.golsCasa ?? 0,
        golsFora: data.golsFora ?? 0,
        encerrado: true,
      })

      logger.info(
        `autoCloseMatches: encerrando ${data.timeCasa?.nome} x ${data.timeFora?.nome} (${docSnap.id})`
      )
    }

    await batch.commit()
    logger.info(`autoCloseMatches: ${snap.size} partida(s) encerrada(s).`)
  }
)
