import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'

initializeApp({ credential: cert(JSON.parse(fs.readFileSync('scripts/serviceAccount.json','utf-8'))) })
const db = getFirestore()

async function main() {
  const snap = await db.collection('matches').get()
  const fases = new Set<string>()
  snap.docs.forEach(d => fases.add(d.data().fase))
  console.log('Fases encontradas:')
  Array.from(fases).sort().forEach(f => console.log(' -', f))
  process.exit(0)
}
main()