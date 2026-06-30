/**
 * Script de reset do Bolão
 * ========================
 * Apaga todos os palpites (predictions + tournament_predictions)
 * e zera pontuacaoTotal de todos os usuários.
 *
 * ⚠️  AÇÃO IRREVERSÍVEL — use apenas antes de abrir o bolão para valer.
 *
 * Como usar:
 *   npm run reset:bolao
 */

import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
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
const BATCH_SIZE = 400

async function deleteCollection(name: string) {
  let deleted = 0
  let snap = await db.collection(name).limit(BATCH_SIZE).get()
  while (!snap.empty) {
    const batch = db.batch()
    snap.docs.forEach((d) => batch.delete(d.ref))
    await batch.commit()
    deleted += snap.docs.length
    snap = await db.collection(name).limit(BATCH_SIZE).get()
  }
  console.log(`  ✅ ${name}: ${deleted} documentos deletados.`)
}

async function resetUserScores() {
  const snap = await db.collection('users').get()
  let updated = 0
  for (let i = 0; i < snap.docs.length; i += BATCH_SIZE) {
    const batch = db.batch()
    snap.docs.slice(i, i + BATCH_SIZE).forEach((d) => {
      batch.update(d.ref, { pontuacaoTotal: 0 })
      updated++
    })
    await batch.commit()
  }
  console.log(`  ✅ users: ${updated} pontuações zeradas.`)
}

async function main() {
  console.log('\n⚠️  RESET DO BOLÃO — iniciando...\n')
  await deleteCollection('predictions')
  await deleteCollection('tournament_predictions')
  await resetUserScores()
  console.log('\n🏁 Reset concluído. Bolão limpo e pronto!\n')
  process.exit(0)
}

main().catch((err) => { console.error('❌', err); process.exit(1) })
