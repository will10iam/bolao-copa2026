/**
 * Faz backup local das coleções matches e predictions em arquivos JSON.
 * Útil antes de operações destrutivas.
 *
 * Como usar:
 *   npm run backup:local
 *
 * Gera arquivos em scripts/backup/
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) { console.error('❌ serviceAccount.json não encontrado.'); process.exit(1) }

initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

const BACKUP_DIR = path.join(process.cwd(), 'scripts', 'backup')

async function backupCollection(name: string) {
  console.log(`📦 Fazendo backup de ${name}...`)
  const snap = await db.collection(name).get()
  const docs: Record<string, unknown> = {}
  snap.docs.forEach(d => { docs[d.id] = d.data() })
  const file = path.join(BACKUP_DIR, `${name}.json`)
  fs.writeFileSync(file, JSON.stringify(docs, null, 2))
  console.log(`   ✅ ${snap.size} documentos salvos em scripts/backup/${name}.json`)
}

async function main() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true })

  console.log(`\n💾 BACKUP LOCAL — ${timestamp}\n`)

  await backupCollection('matches')
  await backupCollection('predictions')
  await backupCollection('users')
  await backupCollection('tournament_predictions')

  console.log(`\n✅ Backup completo em scripts/backup/\n`)
  process.exit(0)
}

main().catch(e => { console.error('❌', e); process.exit(1) })
