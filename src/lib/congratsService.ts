import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export interface CongratEntry {
  fromUid: string
  fromName: string
  sentAt: string // ISO string
}

/** Envia parabéns ao campeão */
export async function sendCongrats(
  championUid: string,
  fromUid: string,
  fromName: string
): Promise<void> {
  const ref = doc(db, 'congratulations', championUid)
  const entry: CongratEntry = {
    fromUid,
    fromName,
    sentAt: new Date().toISOString(),
  }

  const snap = await getDoc(ref)
  if (snap.exists()) {
    await updateDoc(ref, { entries: arrayUnion(entry) })
  } else {
    await setDoc(ref, { entries: [entry] })
  }
}

/** Verifica se o usuário já parabenizou */
export async function alreadyCongratulated(
  championUid: string,
  fromUid: string
): Promise<boolean> {
  const snap = await getDoc(doc(db, 'congratulations', championUid))
  if (!snap.exists()) return false
  const entries: CongratEntry[] = snap.data().entries ?? []
  return entries.some((e) => e.fromUid === fromUid)
}

/** Escuta parabéns pendentes e retorna os novos desde a última visita */
export function onNewCongrats(
  uid: string,
  callback: (entries: CongratEntry[]) => void
): () => void {
  return onSnapshot(doc(db, 'congratulations', uid), (snap) => {
    if (!snap.exists()) return
    const entries: CongratEntry[] = snap.data().entries ?? []
    callback(entries)
  })
}
