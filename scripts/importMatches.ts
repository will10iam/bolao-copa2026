/**
 * Script de importação dos jogos da Copa 2026
 * =============================================
 * Fonte: https://github.com/openfootball/worldcup.json (domínio público, sem API key)
 * Bandeiras: https://flagcdn.com (gratuito, sem API key)
 *
 * Como usar:
 *   1. npm install (na raiz do projeto, se ainda não fez)
 *   2. Certifique-se que o arquivo .env está preenchido com as credenciais Firebase
 *   3. npx tsx scripts/importMatches.ts
 *
 * O script é idempotente: rodá-lo mais de uma vez não duplica jogos
 * (verifica se já existe um jogo com o mesmo par de times + data antes de criar).
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'
import { flagUrl, toSigla } from './flagMap'

// ─── Configuração ─────────────────────────────────────────────────────────────

const SERVICE_ACCOUNT_PATH = path.join(process.cwd(), 'scripts', 'serviceAccount.json')

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error(`
❌ Arquivo serviceAccount.json não encontrado em scripts/serviceAccount.json

Para obter:
  1. Acesse console.firebase.google.com → seu projeto
  2. Configurações do projeto → Contas de serviço
  3. Clique em "Gerar nova chave privada"
  4. Salve o arquivo como scripts/serviceAccount.json
`)
  process.exit(1)
}

const serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf-8')) as ServiceAccount

initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface RawMatch {
  round: string
  date: string
  time?: string
  team1: string
  team2: string
  group?: string
  score?: { ft?: [number, number] }
}

interface RawData {
  name: string
  matches: RawMatch[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Converte "2026-06-11" + "13:00 UTC-6" em Date UTC.
 * Fallback para 12:00 UTC quando horário não está disponível.
 */
function parseDateTime(date: string, time?: string): Date {
  if (!time) return new Date(`${date}T12:00:00Z`)

  // "13:00 UTC-6" → offset = -6
  const match = time.match(/^(\d{2}):(\d{2})\s+UTC([+-]\d+)$/)
  if (!match) return new Date(`${date}T12:00:00Z`)

  const [, hh, mm, offsetStr] = match
  const offsetHours = parseInt(offsetStr, 10)
  const localMs = new Date(`${date}T${hh}:${mm}:00Z`).getTime()
  const utcMs = localMs - offsetHours * 3600 * 1000
  return new Date(utcMs)
}

/**
 * Normaliza a fase/rodada para algo legível.
 * "Matchday 1" → "Grupo A - Rodada 1", etc.
 */
function parseFase(round: string, group?: string): string {
  if (group) return `${group} - ${round.replace('Matchday', 'Rodada')}`

  const knockoutMap: Record<string, string> = {
    'Round of 32': 'Oitavas de Final',
    'Round of 16': 'Oitavas de Final',
    'Quarter-finals': 'Quartas de Final',
    'Semi-finals': 'Semifinal',
    'Match for third place': 'Disputa 3º Lugar',
    'Final': 'Final',
  }
  return knockoutMap[round] ?? round
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌐 Buscando dados de openfootball/worldcup.json ...')

  const url = 'https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json'
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Falha ao buscar dados: ${res.status} ${res.statusText}`)

  const data = (await res.json()) as RawData
  console.log(`✅ ${data.matches.length} jogos encontrados na fonte.`)

  // Verifica jogos já existentes (idempotência)
  const existingSnap = await db.collection('matches').get()
  const existingKeys = new Set(
    existingSnap.docs.map((d) => {
      const doc = d.data()
      return `${doc.timeCasa?.nome}_${doc.timeFora?.nome}_${doc.dataHora?.toDate?.()?.toISOString?.()?.slice(0, 10)}`
    })
  )

  let created = 0
  let skipped = 0

  for (const match of data.matches) {
    // Pula jogos sem times definidos (fases finais antes do sorteio)
    if (!match.team1 || !match.team2) {
      skipped++
      continue
    }

    const dataHora = parseDateTime(match.date, match.time)
    const key = `${match.team1}_${match.team2}_${match.date}`

    if (existingKeys.has(key)) {
      console.log(`⏭  Já existe: ${match.team1} x ${match.team2} (${match.date})`)
      skipped++
      continue
    }

    const hasResult = Array.isArray(match.score?.ft) && match.score.ft.length === 2

    await db.collection('matches').add({
      fase: parseFase(match.round, match.group),
      dataHora: Timestamp.fromDate(dataHora),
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
      golsCasa: hasResult ? match.score!.ft![0] : null,
      golsFora: hasResult ? match.score!.ft![1] : null,
      encerrado: hasResult,
      createdAt: Timestamp.now(),
    })

    console.log(`✅ Criado: ${match.team1} x ${match.team2} (${match.date})`)
    created++
  }

  console.log(`\n🏁 Concluído: ${created} jogos criados, ${skipped} ignorados.`)
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Erro:', err)
  process.exit(1)
})
