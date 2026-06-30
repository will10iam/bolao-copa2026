/**
 * Restaura coleções a partir dos arquivos JSON gerados pelo backup:local.
 *
 * Como usar:
 *   npm run restore:local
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
const BATCH_SIZE = 400

async function restoreCollection(name: string) {
  const file = path.join(BACKUP_DIR, `${name}.json`)
  if (!fs.existsSync(file)) { console.log(`⚠️  ${name}.json não encontrado, pulando.`); return }

  const docs = JSON.parse(fs.readFileSync(file, 'utf-8')) as Record<string, unknown>
  const entries = Object.entries(docs)
  console.log(`📦 Restaurando ${name} (${entries.length} docs)...`)

  // Apaga existentes
  const existing = await db.collection(name).get()
  for (let i = 0; i < existing.docs.length; i += BATCH_SIZE) {
    const batch = db.batch()
    existing.docs.slice(i, i + BATCH_SIZE).forEach(d => batch.delete(d.ref))
    await batch.commit()
  }

  // Insere do backup
  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const batch = db.batch()
    entries.slice(i, i + BATCH_SIZE).forEach(([id, data]) => {
      batch.set(db.collection(name).doc(id), data as Record<string, unknown>)
    })
    await batch.commit()
    console.log(`   ${Math.min(i + BATCH_SIZE, entries.length)}/${entries.length}`)
  }

  console.log(`   ✅ ${name} restaurado!`)
}

async function main() {
  console.log('\n🔄 RESTORE LOCAL\n')
  await restoreCollection('matches')
  await restoreCollection('predictions')
  await restoreCollection('users')
  await restoreCollection('tournament_predictions')
  console.log('\n✅ Restore concluído!\n')
  process.exit(0)
}

main().catch(e => { console.error('❌', e); process.exit(1) })
