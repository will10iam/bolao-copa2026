import { onRequest } from 'firebase-functions/v2/https'
import { logger } from 'firebase-functions/v2'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'
import { calculateMatchPoints, POINTS_EXACT_SCORE, POINTS_CORRECT_WINNER, POINTS_PENALTIES } from './scoring'

export const recalcularPontos = onRequest(
  { region: 'southamerica-east1', timeoutSeconds: 300, memory: '512MiB', cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set('Access-Control-Allow-Origin', '*')
      res.set('Access-Control-Allow-Methods', 'POST')
      res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
      res.status(204).send('')
      return
    }
    res.set('Access-Control-Allow-Origin', '*')
    if (req.method !== 'POST') { res.status(405).send('Method Not Allowed'); return }

    const authHeader = req.headers.authorization ?? ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) { res.status(401).send('Unauthorized'); return }

    try {
      const decoded = await getAuth().verifyIdToken(token)
      const db = getFirestore()
      const userDoc = await db.collection('users').doc(decoded.uid).get()
      if (userDoc.data()?.role !== 'admin') { res.status(403).send('Forbidden'); return }
    } catch {
      res.status(401).send('Invalid token'); return
    }

    const db = getFirestore()

    try {
      const matchesSnap = await db.collection('matches').where('encerrado', '==', true).get()
      const results: Record<string, { golsCasa: number; golsFora: number; classificado: string | null }> = {}
      matchesSnap.docs
        .filter((d) => d.data().golsCasa != null && d.data().golsFora != null)
        .forEach((d) => {
          results[d.id] = {
            golsCasa: Number(d.data().golsCasa),
            golsFora: Number(d.data().golsFora),
            classificado: d.data().classificado ?? null,
          }
        })

      const predsSnap = await db.collection('predictions').get()
      const userTotals: Record<string, { pontuacaoTotal: number; exactScores: number; correctWinners: number; drawAdvances: number }> = {}

      const BATCH_SIZE = 400
      let batch = db.batch()
      let count = 0

      for (const predDoc of predsSnap.docs) {
        const pred = predDoc.data()
        const result = results[pred.matchId]
        const newPontos = result
          ? calculateMatchPoints(
              {
                golsCasa: Number(pred.golsCasa),
                golsFora: Number(pred.golsFora),
                classificado: pred.classificado ?? null,
              },
              result as { golsCasa: number; golsFora: number; classificado: 'timeCasa' | 'timeFora' | null }
            )
          : 0

        batch.update(predDoc.ref, { pontos: newPontos })
        count++

        if (!userTotals[pred.userId]) {
          userTotals[pred.userId] = { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0, drawAdvances: 0 }
        }
        userTotals[pred.userId].pontuacaoTotal += newPontos
        if (newPontos === POINTS_EXACT_SCORE && !pred.classificado)    userTotals[pred.userId].exactScores++
        if (newPontos === POINTS_CORRECT_WINNER)                       userTotals[pred.userId].correctWinners++
        if (newPontos === POINTS_PENALTIES && pred.classificado)       userTotals[pred.userId].drawAdvances++

        if (count >= BATCH_SIZE) { await batch.commit(); batch = db.batch(); count = 0 }
      }
      if (count > 0) await batch.commit()

      const usersSnap = await db.collection('users').get()
      let uBatch = db.batch()
      let uCount = 0

      for (const userDoc of usersSnap.docs) {
        const totals = userTotals[userDoc.id] ?? { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0, drawAdvances: 0 }
        uBatch.update(userDoc.ref, totals)
        uCount++
        if (uCount >= BATCH_SIZE) { await uBatch.commit(); uBatch = db.batch(); uCount = 0 }
      }
      if (uCount > 0) await uBatch.commit()

      logger.info(`recalcularPontos: ${predsSnap.size} palpites, ${usersSnap.size} usuários.`)
      res.status(200).json({ success: true, predictions: predsSnap.size, users: usersSnap.size })
    } catch (err) {
      logger.error('recalcularPontos error:', err)
      res.status(500).json({ success: false, error: String(err) })
    }
  }
)
