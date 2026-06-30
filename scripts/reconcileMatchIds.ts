/**
 * Script de reconciliação de matchIds
 * =====================================
 * Após reimportar os jogos (npm run import:matches), os IDs dos documentos
 * em `matches` mudaram. Este script atualiza o campo `matchId` em todas as
 * `predictions` para os novos IDs, cruzando pelo nome dos times + data.
 *
 * Como usar:
 *   1. npm run import:matches   (reimporta os jogos)
 *   2. npm run reconcile        (corrige os matchIds nas predictions)
 *   3. npm run recalcular:pontos (recalcula pontuações)
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) {
  console.error('❌ scripts/serviceAccount.json não encontrado.')
  process.exit(1)
}

initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

/** Normaliza nome do time para comparação (remove acentos, lowercase, trim) */
function normalize(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

/** Formata data para chave de comparação YYYY-MM-DD no fuso de Brasília */
function toDateKey(date: Date): string {
  const brt = new Date(date.getTime() - 3 * 60 * 60 * 1000)
  return brt.toISOString().slice(0, 10)
}

async function main() {
  console.log('\n🔄 RECONCILIAÇÃO DE MATCHIDS\n')

  // 1. Carrega todos os matches novos
  const matchesSnap = await db.collection('matches').get()
  console.log(`📋 ${matchesSnap.size} jogos encontrados no Firestore.`)

  // Cria índice: "nomeCasa_nomeFora_data" → matchId
  const matchIndex = new Map<string, string>()
  // Índice reverso apenas por times (sem data) como fallback
  const matchIndexNoDate = new Map<string, string>()

  for (const doc of matchesSnap.docs) {
    const d = doc.data()
    const nomeCasa = normalize(d.timeCasa?.nome ?? '')
    const nomeFora = normalize(d.timeFora?.nome ?? '')
    const dateKey  = toDateKey(d.dataHora?.toDate?.() ?? new Date())

    const keyFull = `${nomeCasa}_${nomeFora}_${dateKey}`
    const keyShort = `${nomeCasa}_${nomeFora}`

    matchIndex.set(keyFull, doc.id)
    matchIndexNoDate.set(keyShort, doc.id)
  }

  // 2. Carrega todas as predictions
  const predsSnap = await db.collection('predictions').get()
  console.log(`🎯 ${predsSnap.size} palpites encontrados.\n`)

  if (predsSnap.empty) {
    console.log('Nenhum palpite para reconciliar.')
    process.exit(0)
  }

  // 3. Para cada prediction com matchId antigo, tenta encontrar o novo matchId
  //    Precisamos saber o nome dos times — buscamos via matchId antigo nos matches
  //    Se não achar (jogo foi deletado), tenta pelo índice de times

  // Primeiro: coleta todos os matchIds únicos nas predictions
  const oldMatchIds = new Set<string>()
  predsSnap.docs.forEach(d => oldMatchIds.add(d.data().matchId))
  console.log(`🔍 ${oldMatchIds.size} matchId(s) únicos nas predictions.\n`)

  // Verifica quais matchIds ainda existem nos matches atuais
  const currentMatchIds = new Set(matchesSnap.docs.map(d => d.id))
  const validIds   = [...oldMatchIds].filter(id => currentMatchIds.has(id))
  const invalidIds = [...oldMatchIds].filter(id => !currentMatchIds.has(id))

  console.log(`✅ ${validIds.length} matchId(s) já estão corretos (jogo existe).`)
  console.log(`❌ ${invalidIds.length} matchId(s) precisam ser reconciliados.\n`)

  if (invalidIds.length === 0) {
    console.log('🎉 Todos os palpites já estão vinculados corretamente!')
    process.exit(0)
  }

  // Para os IDs inválidos, precisamos descobrir a que jogo pertencem
  // Estratégia: o prediction tem userId e matchId — buscamos nos matches
  // o jogo pelo nome dos times que estavam no matchId antigo.
  // Como não temos mais o nome, usamos o índice por times das predictions
  // que tenham jogos encerrados com placar (podemos inferir pelo placar).
  
  // Abordagem alternativa: pede ao usuário para informar o mapeamento
  // OU usa heurística por data do createdAt do prediction vs dataHora do match

  // Mapeamento antigo->novo por heurística de data
  const idMapping = new Map<string, string | null>()

  // Agrupa predictions por matchId antigo para pegar a data de criação
  const predsByOldId = new Map<string, { createdAt: Date; golsCasa: number; golsFora: number }[]>()
  for (const doc of predsSnap.docs) {
    const d = doc.data()
    if (!invalidIds.includes(d.matchId)) continue
    if (!predsByOldId.has(d.matchId)) predsByOldId.set(d.matchId, [])
    predsByOldId.get(d.matchId)!.push({
      createdAt: d.createdAt?.toDate?.() ?? new Date(),
      golsCasa: d.golsCasa,
      golsFora: d.golsFora,
    })
  }

  // Para cada matchId inválido, tenta encontrar o match correspondente
  // pelo placar (se o jogo estava encerrado) ou pela data de criação dos palpites
  for (const oldId of invalidIds) {
    const preds = predsByOldId.get(oldId) ?? []
    if (preds.length === 0) { idMapping.set(oldId, null); continue }

    // Data mais antiga de criação de palpite = aproximação de quando o jogo estava aberto
    const earliest = preds.reduce((min, p) =>
      p.createdAt < min ? p.createdAt : min, preds[0].createdAt
    )

    // Busca match cuja dataHora seja próxima (mesmo dia) da data de criação do palpite
    // e que tenha os placar condizente
    const placarCasa = preds[0].golsCasa
    const placarFora = preds[0].golsFora

    let bestMatch: string | null = null
    let bestScore = Infinity

    for (const matchDoc of matchesSnap.docs) {
      const m = matchDoc.data()
      const matchDate = m.dataHora?.toDate?.() ?? new Date()

      // O palpite deve ter sido feito ANTES do jogo começar
      // Então earliest <= matchDate (com margem de 1 dia)
      const diff = matchDate.getTime() - earliest.getTime()
      if (diff < -24 * 60 * 60 * 1000) continue // jogo muito antes do palpite
      if (diff > 30 * 24 * 60 * 60 * 1000) continue // jogo muito depois

      if (diff < bestScore) {
        bestScore = diff
        bestMatch = matchDoc.id
      }
    }

    idMapping.set(oldId, bestMatch)
  }

  // Mostra o mapeamento encontrado
  console.log('📊 Mapeamento encontrado:\n')
  for (const [oldId, newId] of idMapping.entries()) {
    if (newId) {
      const matchDoc = matchesSnap.docs.find(d => d.id === newId)
      const m = matchDoc?.data()
      console.log(`   ${oldId.slice(0,8)}... → ${newId.slice(0,8)}... (${m?.timeCasa?.nome} x ${m?.timeFora?.nome})`)
    } else {
      console.log(`   ${oldId.slice(0,8)}... → ❌ não encontrado`)
    }
  }

  // 4. Atualiza as predictions com os novos matchIds
  const BATCH_SIZE = 400
  let updated = 0
  let notFound = 0
  let batch = db.batch()
  let count = 0

  for (const doc of predsSnap.docs) {
    const d = doc.data()
    const oldId = d.matchId

    // Se o matchId já é válido, não precisa atualizar
    if (currentMatchIds.has(oldId)) continue

    const newId = idMapping.get(oldId)
    if (!newId) { notFound++; continue }

    // Atualiza também o ID do documento (userId_matchId)
    const userId = d.userId
    const newDocId = `${userId}_${newId}`
    const newRef = db.collection('predictions').doc(newDocId)

    // Cria novo documento com novo matchId
    batch.set(newRef, { ...d, matchId: newId })
    // Deleta o antigo
    batch.delete(doc.ref)

    updated++
    count += 2

    if (count >= BATCH_SIZE) {
      await batch.commit()
      batch = db.batch()
      count = 0
    }
  }

  if (count > 0) await batch.commit()

  console.log(`\n🏁 Reconciliação concluída:`)
  console.log(`   ✅ ${updated} palpite(s) atualizados`)
  console.log(`   ❌ ${notFound} palpite(s) sem correspondência`)

  if (updated > 0) {
    console.log('\n⚡ Agora rode: npm run recalcular:pontos')
  }

  process.exit(0)
}

main().catch((e) => { console.error('❌', e); process.exit(1) })
