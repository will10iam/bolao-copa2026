/**
 * Reverte a correção de times genéricos usando o arquivo de backup gerado
 * por fixGenericTeams.ts.
 *
 * Como usar:
 *   npm run revert:generic-teams -- matches-before-fix-2026-06-30T12-00-00.json
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) { console.error('❌ serviceAccount.json não encontrado.'); process.exit(1) }
initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

const fileName = process.argv[2]
if (!fileName) {
  console.error('❌ Informe o nome do arquivo de backup.')
  console.error('   Uso: npm run revert:generic-teams -- matches-before-fix-XXXX.json')
  process.exit(1)
}

const backupFile = path.join(process.cwd(), 'scripts', 'backup', fileName)
if (!fs.existsSync(backupFile)) {
  console.error(`❌ Arquivo não encontrado: scripts/backup/${fileName}`)
  process.exit(1)
}

async function main() {
  console.log(`\n🔄 REVERTENDO usando ${fileName}\n`)

  const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf-8')) as Record<string, { timeCasa: unknown; timeFora: unknown }>
  const entries = Object.entries(backupData)

  console.log(`📋 ${entries.length} jogo(s) para reverter.\n`)

  for (const [matchId, data] of entries) {
    await db.collection('matches').doc(matchId).update({
      timeCasa: data.timeCasa,
      timeFora: data.timeFora,
    })
    console.log(`✅ Revertido: ${matchId}`)
  }

  console.log(`\n🏁 Reversão concluída! ${entries.length} jogo(s) restaurado(s).\n`)
  process.exit(0)
}

main().catch((e) => { console.error('❌', e); process.exit(1) })
