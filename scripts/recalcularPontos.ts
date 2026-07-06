import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) { console.error('❌ serviceAccount.json não encontrado.'); process.exit(1) }
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

const POINTS_EXACT = 10
const POINTS_WINNER = 5
const POINTS_PENALTIES = 10

type Outcome = 'casa' | 'fora' | 'empate'
function outcome(g1: number, g2: number): Outcome {
  if (g1 > g2) return 'casa'
  if (g1 < g2) return 'fora'
  return 'empate'
}

interface PredIn { golsCasa: number; golsFora: number; classificado?: string | null }
interface ResIn  { golsCasa: number; golsFora: number; classificado?: string | null }

function calcPoints(pred: PredIn, result: ResIn): number {
  const predO = outcome(pred.golsCasa, pred.golsFora)
  const resO  = outcome(result.golsCasa, result.golsFora)

  if (pred.golsCasa === result.golsCasa && pred.golsFora === result.golsFora) return POINTS_EXACT

  if (resO === 'empate') {
    if (predO === 'empate') {
      if (pred.classificado && result.classificado && pred.classificado === result.classificado) return POINTS_PENALTIES
      return 0
    }
    return 0
  }

  if (predO === resO) return POINTS_WINNER
  return 0
}

async function main() {
  console.log('\n🔄 RECÁLCULO COMPLETO DE PONTOS (com regras de pênaltis)\n')

  const matchesSnap = await db.collection('matches').where('encerrado', '==', true).get()
  const results: Record<string, ResIn> = {}
  matchesSnap.docs
    .filter(d => d.data().golsCasa != null && d.data().golsFora != null)
    .forEach(d => {
      results[d.id] = {
        golsCasa: Number(d.data().golsCasa),
        golsFora: Number(d.data().golsFora),
        classificado: d.data().classificado ?? null,
      }
    })
  console.log(`📋 ${Object.keys(results).length} jogos encerrados com placar válido.`)

  const predsSnap = await db.collection('predictions').get()
  console.log(`🎯 ${predsSnap.size} palpites encontrados.`)

  const usersSnap = await db.collection('users').get()
  console.log(`👤 ${usersSnap.size} usuários encontrados.\n`)

  const BATCH_SIZE = 400

  // Zera contadores
  for (let i = 0; i < usersSnap.docs.length; i += BATCH_SIZE) {
    const batch = db.batch()
    usersSnap.docs.slice(i, i + BATCH_SIZE).forEach(d => {
      batch.update(d.ref, { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0, drawAdvances: 0 })
    })
    await batch.commit()
  }
  console.log('✅ Pontuações zeradas.\n')

  const userIncrements: Record<string, { pontuacaoTotal: number; exactScores: number; correctWinners: number; drawAdvances: number }> = {}

  let currentBatch = db.batch()
  let batchCount = 0
  let processed = 0

  for (const predDoc of predsSnap.docs) {
    const pred = predDoc.data()
    const result = results[pred.matchId]
    const newPontos = result
      ? calcPoints(
          { golsCasa: Number(pred.golsCasa), golsFora: Number(pred.golsFora), classificado: pred.classificado ?? null },
          result
        )
      : 0

    currentBatch.update(predDoc.ref, { pontos: newPontos })
    batchCount++
    processed++

    if (!userIncrements[pred.userId]) {
      userIncrements[pred.userId] = { pontuacaoTotal: 0, exactScores: 0, correctWinners: 0, drawAdvances: 0 }
    }
    userIncrements[pred.userId].pontuacaoTotal += newPontos
    if (newPontos === POINTS_EXACT && !pred.classificado)      userIncrements[pred.userId].exactScores++
    if (newPontos === POINTS_WINNER)                            userIncrements[pred.userId].correctWinners++
    if (newPontos === POINTS_PENALTIES && pred.classificado)    userIncrements[pred.userId].drawAdvances++

    if (batchCount >= BATCH_SIZE) {
      await currentBatch.commit()
      currentBatch = db.batch()
      batchCount = 0
    }
  }
  if (batchCount > 0) await currentBatch.commit()
  console.log(`✅ ${processed} palpites recalculados.`)

  const userEntries = Object.entries(userIncrements)
  for (let i = 0; i < userEntries.length; i += BATCH_SIZE) {
    const batch = db.batch()
    userEntries.slice(i, i + BATCH_SIZE).forEach(([uid, inc]) => {
      batch.update(db.collection('users').doc(uid), inc)
    })
    await batch.commit()
  }
  console.log(`✅ Pontuações de ${userEntries.length} usuário(s) atualizadas.`)

  console.log('\n📊 Resumo:')
  const updated = await db.collection('users').orderBy('pontuacaoTotal', 'desc').get()
  updated.docs.forEach((d, i) => {
    const u = d.data()
    console.log(`  ${i+1}. ${u.nome} — ${u.pontuacaoTotal} pts (${u.exactScores ?? 0} exatos, ${u.drawAdvances ?? 0} pênaltis)`)
  })

  console.log('\n🏁 Concluído!\n')
  process.exit(0)
}

main().catch(e => { console.error('❌', e); process.exit(1) })
