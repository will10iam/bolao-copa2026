/**
 * Script de correção seletiva de times genéricos
 * =================================================
 * Atualiza APENAS o campo timeCasa/timeFora dos jogos que ainda têm
 * nomes genéricos (ex: "D", "3B/E/F/I/J"), sem deletar nenhum documento
 * e sem alterar o matchId — 100% seguro para os predictions existentes.
 *
 * Faz backup automático antes de qualquer alteração em
 * scripts/backup/matches-before-fix-{timestamp}.json
 *
 * Como usar:
 *   npm run fix:generic-teams
 *
 * Para reverter:
 *   npm run revert:generic-teams -- matches-before-fix-2026-06-30T12-00-00.json
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'
import { flagUrl, toSigla } from './flagMap'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) {
  console.error('❌ scripts/serviceAccount.json não encontrado.')
  process.exit(1)
}

initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

const BACKUP_DIR = path.join(process.cwd(), 'scripts', 'backup')

interface RawMatch {
  round: string
  date: string
  time?: string
  team1: string
  team2: string
  group?: string
}

interface RawData {
  matches: RawMatch[]
}

/** Detecta se o nome do time é genérico/placeholder */
function isGenericTeam(name: string): boolean {
  if (!name || name.trim() === '') return true
  return /^(\d?[A-Z]{1,2}(\/[A-Z])*|winner|runner.?up|loser|tbd|tba|\d+[a-z]+)/i.test(name.trim())
}

/** Normaliza data para comparação YYYY-MM-DD */
function toDateKey(date: Date): string {
  const brt = new Date(date.getTime() - 3 * 60 * 60 * 1000)
  return brt.toISOString().slice(0, 10)
}

async function main() {
  console.log('\n🔧 CORREÇÃO SELETIVA DE TIMES GENÉRICOS\n')

  // 1. Busca todos os matches do Firestore
  const matchesSnap = await db.collection('matches').get()
  console.log(`📋 ${matchesSnap.size} jogos no Firestore.`)

  // 2. Filtra os que têm time genérico
  const genericMatches = matchesSnap.docs.filter((d) => {
    const data = d.data()
    return isGenericTeam(data.timeCasa?.nome ?? '') || isGenericTeam(data.timeFora?.nome ?? '')
  })

  if (genericMatches.length === 0) {
    console.log('✅ Nenhum jogo com time genérico encontrado. Nada a fazer.')
    process.exit(0)
  }

  console.log(`🔍 ${genericMatches.length} jogo(s) com time genérico encontrado(s):\n`)
  genericMatches.forEach((d) => {
    const data = d.data()
    console.log(`   - ${data.timeCasa?.nome} x ${data.timeFora?.nome} (${data.fase}, ${data.dataHora?.toDate?.()?.toLocaleDateString('pt-BR')})`)
  })

  // 3. BACKUP antes de qualquer alteração
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true })
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const backupFile = path.join(BACKUP_DIR, `matches-before-fix-${timestamp}.json`)

  const backupData: Record<string, unknown> = {}
  genericMatches.forEach((d) => { backupData[d.id] = d.data() })
  fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2))
  console.log(`\n💾 Backup salvo em: scripts/backup/matches-before-fix-${timestamp}.json`)

  // 4. Busca dados atualizados da fonte
  console.log('\n🌐 Buscando dados atualizados de openfootball/worldcup.json...')
  const url = 'https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json'
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Falha ao buscar dados: ${res.status}`)
  const sourceData = (await res.json()) as RawData
  console.log(`✅ ${sourceData.matches.length} jogos na fonte.\n`)

  // 5. Para cada jogo genérico, tenta encontrar a correspondência na fonte pela DATA
  let updated = 0
  let stillGeneric = 0

  for (const matchDoc of genericMatches) {
    const data = matchDoc.data()
    const matchDateKey = toDateKey(data.dataHora?.toDate?.() ?? new Date())
    const matchTime = data.dataHora?.toDate?.()
    const matchHourMin = matchTime
      ? `${String(matchTime.getUTCHours()).padStart(2, '0')}:${String(matchTime.getUTCMinutes()).padStart(2, '0')}`
      : null

    // Busca na fonte um jogo na mesma data com times definidos
    const candidates = sourceData.matches.filter((m) => {
      if (m.date !== matchDateKey) return false
      if (!m.team1 || !m.team2) return false
      if (isGenericTeam(m.team1) || isGenericTeam(m.team2)) return false
      return true
    })

    // Se só há 1 candidato na mesma data, usa ele
    // Se há mais de 1, tenta desempatar pela fase/round
    let match: RawMatch | undefined

    if (candidates.length === 1) {
      match = candidates[0]
    } else if (candidates.length > 1) {
      // Tenta achar pelo round/fase
      match = candidates.find((m) => {
        const roundNorm = m.round.toLowerCase()
        const faseNorm = (data.fase ?? '').toLowerCase()
        return faseNorm.includes(roundNorm) || roundNorm.includes('16') && faseNorm.includes('oitavas')
      })
    }

    if (!match) {
      console.log(`⏭  Sem correspondência ainda: ${data.timeCasa?.nome} x ${data.timeFora?.nome} (${matchDateKey})`)
      stillGeneric++
      continue
    }

    // Atualiza apenas os campos de time — NÃO mexe no matchId nem deleta nada
    await matchDoc.ref.update({
      timeCasa: {
        nome: match.team1,
        sigla: toSigla(match.team1),
        escudo: flagUrl(match.team1),
      },
      timeFora: {
        nome: match.team2,
        sigla: toSigla(match.team2),
        escudo: flagUrl(match.team2),
      },
    })

    console.log(`✅ Atualizado: ${data.timeCasa?.nome} x ${data.timeFora?.nome} → ${match.team1} x ${match.team2}`)
    updated++
  }

  console.log(`\n🏁 Concluído:`)
  console.log(`   ✅ ${updated} jogo(s) corrigido(s)`)
  console.log(`   ⏭  ${stillGeneric} jogo(s) ainda sem definição na fonte`)

  if (updated > 0) {
    console.log(`\n💡 Para reverter esta operação, rode:`)
    console.log(`   npm run revert:generic-teams -- matches-before-fix-${timestamp}.json`)
  }

  process.exit(0)
}

main().catch((e) => { console.error('❌', e); process.exit(1) })
