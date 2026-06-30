import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

/**
 * Usa um ID determinístico `${userId}_${matchId}` para garantir unicidade
 * (equivalente ao índice composto userId+matchId do DATABASE.md) sem
 * precisar de uma consulta extra antes de gravar.
 */
function predictionDocId(userId: string, matchId: string) {
  return `${userId}_${matchId}`
}

interface SavePredictionInput {
  userId: string
  matchId: string
  golsCasa: number
  golsFora: number
}

/** Cria ou atualiza o palpite do usuário para uma partida. */
export async function savePrediction({ userId, matchId, golsCasa, golsFora }: SavePredictionInput) {
  const ref = doc(db, 'predictions', predictionDocId(userId, matchId))
  const existing = await getDoc(ref)

  if (existing.exists()) {
    await setDoc(
      ref,
      {
        userId,
        matchId,
        golsCasa,
        golsFora,
        pontos: existing.data().pontos ?? 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
  } else {
    await setDoc(ref, {
      userId,
      matchId,
      golsCasa,
      golsFora,
      pontos: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
}
