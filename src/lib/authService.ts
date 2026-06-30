import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import type { AppUser } from '@/types'

/** Cria a conta no Firebase Auth e o documento users/{uid} no Firestore. */
export async function registerUser(nome: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const { user } = credential

  await updateProfile(user, { displayName: nome })

  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    nome,
    email,
    role: 'user',
    pontuacaoTotal: 0,
    createdAt: serverTimestamp(),
  })

  return user
}

export async function loginUser(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export async function logoutUser() {
  await firebaseSignOut(auth)
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email)
}

/** Busca o documento users/{uid}, retornando null se não existir. */
export async function fetchAppUser(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  if (!snap.exists()) return null
  return snap.data() as AppUser
}

/** Traduz códigos de erro do Firebase Auth para mensagens em pt-BR. */
export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? ''

  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/weak-password': 'A senha deve ter no mínimo 6 caracteres.',
    'auth/user-not-found': 'E-mail ou senha incorretos.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
    'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
  }

  return messages[code] ?? 'Ocorreu um erro. Tente novamente.'
}
