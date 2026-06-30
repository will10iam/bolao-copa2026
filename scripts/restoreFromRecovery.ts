/**
 * Restaura matches e predictions do banco bolao-recovery para o (default).
 *
 * Como usar:
 *   npm run restore:recovery
 *
 * O que faz:
 *   1. Lê matches do bolao-recovery e substitui no (default)
 *   2. Lê predictions do bolao-recovery e substitui no (default)
 *   3. Mantém users e tournament_predictions intactos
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

const serviceAccount = JSON.parse(fs.readFileSync(SA, 'utf-8')) as ServiceAccount

// App principal (default)
const mainApp = initializeApp({ credential: cert(serviceAccount) }, 'main')
const mainDb = getFirestore(mainApp)

// App de recovery
const recoveryApp = initializeApp(
  {
    credential: cert(serviceAccount),
    databaseURL: undefined,
  },
  'recovery'
)
const recoveryDb = getFirestore(recoveryApp)
recoveryDb.settings({ databaseId: 'bolao-recovery' })

const BATCH_SIZE = 400

async function copyCollection(
  sourceDb: FirebaseFirestore.Firestore,
  targetDb: FirebaseFirestore.Firestore,
  collectionName: string
) {
  console.log(`\n📦 Copiando ${collectionName}...`)

  // 1. Apaga todos os documentos existentes no target
  const existingSnap = await targetDb.collection(collectionName).get()
  if (!existingSnap.empty) {
    console.log(`   🗑  Removendo ${existingSnap.size} documentos existentes...`)
    for (let i = 0; i < existingSnap.docs.length; i += BATCH_SIZE) {
      const batch = targetDb.batch()
      existingSnap.docs.slice(i, i + BATCH_SIZE).forEach(d => batch.delete(d.ref))
      await batch.commit()
    }
  }

  // 2. Copia todos os documentos do source
  const sourceSnap = await sourceDb.collection(collectionName).get()
  console.log(`   📋 Copiando ${sourceSnap.size} documentos do recovery...`)

  for (let i = 0; i < sourceSnap.docs.length; i += BATCH_SIZE) {
    const batch = targetDb.batch()
    sourceSnap.docs.slice(i, i + BATCH_SIZE).forEach(d => {
      batch.set(targetDb.collection(collectionName).doc(d.id), d.data())
    })
    await batch.commit()
    console.log(`   ✅ ${Math.min(i + BATCH_SIZE, sourceSnap.size)}/${sourceSnap.size}`)
  }

  console.log(`   ✅ ${collectionName} restaurado com sucesso!`)
}

async function main() {
  console.log('\n🔄 RESTAURAÇÃO DO BANCO DE DADOS\n')
  console.log('Origem:  bolao-recovery (snapshot 27/06 21:40)')
  console.log('Destino: (default)\n')

  // Restaura matches
  await copyCollection(recoveryDb, mainDb, 'matches')

  // Restaura predictions
  await copyCollection(recoveryDb, mainDb, 'predictions')

  console.log('\n🏁 Restauração concluída!')
  console.log('\n⚡ Agora rode: npm run recalcular:pontos')
  console.log('   Isso vai recalcular todas as pontuações com base nos dados restaurados.\n')

  process.exit(0)
}

main().catch((e) => { console.error('❌', e); process.exit(1) })
