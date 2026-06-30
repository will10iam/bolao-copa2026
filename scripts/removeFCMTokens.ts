/**
 * Remove o campo fcmToken de todos os usuários no Firestore.
 * Rode uma vez após desativar o FCM.
 *
 * npm run remove:fcm
 */
import { initializeApp, cert, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as path from 'path'

const SA = path.join(process.cwd(), 'scripts', 'serviceAccount.json')
if (!fs.existsSync(SA)) { console.error('❌ serviceAccount.json não encontrado.'); process.exit(1) }

initializeApp({ credential: cert(JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount) })
const db = getFirestore()

async function main() {
  console.log('\n🧹 Removendo fcmTokens...\n')
  const snap = await db.collection('users').where('fcmToken', '!=', null).get()
  if (snap.empty) { console.log('Nenhum token encontrado.'); process.exit(0) }

  const BATCH = 400
  for (let i = 0; i < snap.docs.length; i += BATCH) {
    const batch = db.batch()
    snap.docs.slice(i, i + BATCH).forEach(d => batch.update(d.ref, { fcmToken: FieldValue.delete() }))
    await batch.commit()
  }

  console.log(`✅ ${snap.size} fcmToken(s) removido(s).\n`)
  process.exit(0)
}

main().catch(e => { console.error('❌', e); process.exit(1) })
