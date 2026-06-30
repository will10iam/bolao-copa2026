/**
 * Remove jogos com times genéricos/indefinidos da coleção matches.
 * Ex: times com sigla "A", "B", "1A", "2B", "Winner Group A" etc.
 *
 * Como usar:
 *   npm run clean:matches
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

/** Retorna true se o nome do time for genérico/placeholder */
function isGeneric(name: string): boolean {
  if (!name || name.trim() === '') return true
  return /^(\d?[A-Z]{1,2}|winner|runner.?up|loser|tbd|tba|\d+[a-z]+)/i.test(name.trim())
}

async function main() {
  console.log('\n🔍 Buscando jogos com times genéricos...\n')

  const snap = await db.collection('matches').get()
  const toDelete: { id: string; desc: string }[] = []

  for (const doc of snap.docs) {
    const d = doc.data()
    const nomeCasa = d.timeCasa?.nome ?? ''
    const nomeFora = d.timeFora?.nome ?? ''

    if (isGeneric(nomeCasa) || isGeneric(nomeFora)) {
      toDelete.push({
        id: doc.id,
        desc: `${nomeCasa} x ${nomeFora} (${d.fase ?? ''} - ${d.dataHora?.toDate?.()?.toLocaleDateString('pt-BR') ?? ''})`,
      })
    }
  }

  if (toDelete.length === 0) {
    console.log('✅ Nenhum jogo genérico encontrado. Nada a deletar.')
    process.exit(0)
  }

  console.log(`🗑  ${toDelete.length} jogo(s) genérico(s) encontrado(s):\n`)
  toDelete.forEach((m) => console.log(`   - ${m.desc}`))

  console.log('\nDeletando...')

  const BATCH = 400
  for (let i = 0; i < toDelete.length; i += BATCH) {
    const batch = db.batch()
    toDelete.slice(i, i + BATCH).forEach((m) => {
      batch.delete(db.collection('matches').doc(m.id))
    })
    await batch.commit()
  }

  console.log(`\n✅ ${toDelete.length} jogo(s) deletado(s) com sucesso!\n`)
  process.exit(0)
}

main().catch((e) => { console.error('❌', e); process.exit(1) })
