import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface SaveTournamentPredictionInput {
  userId: string
  campeao: string
  viceCampeao: string
  artilheiro: string
}

/** Cria ou atualiza o palpite especial do usuário (tournament_predictions/{uid}). */
export async function saveTournamentPrediction({
  userId,
  campeao,
  viceCampeao,
  artilheiro,
}: SaveTournamentPredictionInput) {
  await setDoc(
    doc(db, 'tournament_predictions', userId),
    {
      userId,
      campeao,
      viceCampeao,
      artilheiro,
      createdAt: serverTimestamp(),
    },
    { merge: true }
  )
}
