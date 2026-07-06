import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import type { Classificado } from '@/types'

function predictionDocId(userId: string, matchId: string) {
  return `${userId}_${matchId}`
}

interface SavePredictionInput {
  userId: string
  matchId: string
  golsCasa: number
  golsFora: number
  classificado?: Classificado | null
}

/**
 * Cria ou atualiza o palpite do usuário.
 * Pode ser chamado livremente quantas vezes o usuário quiser,
 * desde que a partida ainda não tenha começado (validado no GameCard).
 */
export async function savePrediction({
  userId, matchId, golsCasa, golsFora, classificado,
}: SavePredictionInput) {
  const ref = doc(db, 'predictions', predictionDocId(userId, matchId))
  const existing = await getDoc(ref)
  const isDraw = golsCasa === golsFora

  const payload = {
    userId,
    matchId,
    golsCasa,
    golsFora,
    classificado: isDraw ? (classificado ?? null) : null,
    updatedAt: serverTimestamp(),
  }

  if (existing.exists()) {
    await setDoc(ref, { ...payload, pontos: existing.data().pontos ?? 0 }, { merge: true })
  } else {
    await setDoc(ref, { ...payload, pontos: 0, createdAt: serverTimestamp() })
  }
}
