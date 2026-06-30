/**
 * Script de recálculo completo de pontos
 * =======================================
 * Zera todos os pontos e recalcula do zero baseado nos palpites
 * registrados vs resultados reais dos jogos encerrados.
 *
 * Útil quando:
 * - Houve inconsistência no banco
 * - Jogos foram reabertos/corrigidos manualmente
 * - Cloud Function falhou em algum momento
 *
 * Como usar:
 *   npm run recalcular:pontos
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SERVICE_ACCOUNT_PATH = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error('❌ scripts/serviceAccount.json não encontrado.')
  process.exit(1)
}

const serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf-8')) as ServiceAccount
initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

// ── Regras de pontuação (espelho do scoring.ts das functions) ──────────────

const POINTS_EXACT  = 10
const POINTS_WINNER = 5

function outcome(g1: number, g2: number) {
  return g1 > g2 ? 'casa' : g1 < g2 ? 'fora' : 'empate'
}

function calcPoints(pred: { golsCasa: number; golsFora: number }, result: { golsCasa: number; golsFora: number }): number {
  if (pred.golsCasa === result.golsCasa && pred.golsFora === result.golsFora) return POINTS_EXACT
  if (outcome(pred.golsCasa, pred.golsFora) === outcome(result.golsCasa, result.golsFora)) return POINTS_WINNER
  return 0
}

// ── Main ──────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🔄 RECÁLCULO COMPLETO DE PONTOS\n')

  // 1. Busca todos os jogos encerrados com placar válido
  const matchesSnap = await db.collection('matches').where('encerrado', '==', true).get()
  const encerrados = matchesSnap.docs.filter(
    (d) => d.data().golsCasa != null && d.data().golsFora != null
  )
  console.log(`📋 ${encerrados.length} jogos encerrados encontrados.`)

  // 2. Busca todos os palpites
  const predsSnap = await db.collection('predictions').get()
  console.log(`🎯 ${predsSnap.size} palpites encontrados.`)

  // 3. Busca todos os usuários
  const usersSnap = await db.collection('users').get()
  console.log(`👤 ${usersSnap.size} usuários encontrados.\n`)

  // 4. Mapa matchId → resultado
  const results: Record<string, { golsCasa: number; golsFora: number }> = {}
  encerrados.forEach((d) => {
    const data = d.data()
    results[d.id] = { golsCasa: Number(data.golsCasa), golsFora: Number(data.golsFora) }
  })

  // 5. Zera contadores de todos os usuários
  const BATCH_SIZE = 400
  const userDocs = usersSnap.docs
  for (let i = 0; i < userDocs.length; i += BATCH_SIZE) {
    const batch = db.batch()
    userDocs.slice(i, i + BATCH_SIZE).forEach((d) => {
      batch.update(d.ref, { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0 })
    })
    await batch.commit()
  }
  console.log('✅ Pontuações zeradas.\n')

  // 6. Recalcula cada palpite
  // Acumula incrementos por usuário para aplicar em batch
  const userIncrements: Record<string, { pontuacaoTotal: number; exactScores: number; correctWinners: number }> = {}

  const predBatches: FirebaseFirestore.WriteBatch[] = []
  let currentBatch = db.batch()
  let batchCount = 0

  for (const predDoc of predsSnap.docs) {
    const pred = predDoc.data()
    const result = results[pred.matchId]

    let newPontos = 0
    if (result) {
      newPontos = calcPoints(
        { golsCasa: Number(pred.golsCasa), golsFora: Number(pred.golsFora) },
        result
      )
    }

    currentBatch.update(predDoc.ref, { pontos: newPontos })
    batchCount++

    if (!userIncrements[pred.userId]) {
      userIncrements[pred.userId] = { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0 }
    }
    userIncrements[pred.userId].pontuacaoTotal += newPontos
    if (newPontos === POINTS_EXACT)  userIncrements[pred.userId].exactScores++
    if (newPontos === POINTS_WINNER) userIncrements[pred.userId].correctWinners++

    if (batchCount >= BATCH_SIZE) {
      predBatches.push(currentBatch)
      currentBatch = db.batch()
      batchCount = 0
    }
  }
  if (batchCount > 0) predBatches.push(currentBatch)

  for (const batch of predBatches) await batch.commit()
  console.log(`✅ ${predsSnap.size} palpites recalculados.`)

  // 7. Aplica incrementos nos usuários
  const userEntries = Object.entries(userIncrements)
  for (let i = 0; i < userEntries.length; i += BATCH_SIZE) {
    const batch = db.batch()
    userEntries.slice(i, i + BATCH_SIZE).forEach(([uid, inc]) => {
      batch.update(db.collection('users').doc(uid), {
        pontuacaoTotal:  inc.pontuacaoTotal,
        exactScores:     inc.exactScores,
        correctWinners:  inc.correctWinners,
      })
    })
    await batch.commit()
  }
  console.log(`✅ Pontuações de ${userEntries.length} usuário(s) atualizadas.`)

  // 8. Resumo
  console.log('\n📊 Resumo por usuário:')
  const updatedUsers = await db.collection('users').orderBy('pontuacaoTotal', 'desc').get()
  updatedUsers.docs.forEach((d, i) => {
    const u = d.data()
    console.log(`  ${i + 1}. ${u.nome} — ${u.pontuacaoTotal} pts (${u.exactScores ?? 0} exatos)`)
  })

  console.log('\n🏁 Recálculo concluído!\n')
  process.exit(0)
}

main().catch((err) => { console.error('❌', err); process.exit(1) })
