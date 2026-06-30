import {
  updateProfile,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
  sendEmailVerification,
} from 'firebase/auth'
import {
  doc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from 'firebase/firestore'
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage'
import { auth, db, storage } from './firebase'
import { getAuthErrorMessage } from './authService'

/** Atualiza o nome no Firebase Auth e no Firestore. */
export async function updateUserName(nome: string) {
  const user = auth.currentUser
  if (!user) throw new Error('Usuário não autenticado.')
  await updateProfile(user, { displayName: nome })
  await updateDoc(doc(db, 'users', user.uid), { nome })
}

/** Atualiza o e-mail no Firebase Auth. Requer re-autenticação recente. */
export async function updateUserEmail(email: string) {
  const user = auth.currentUser
  if (!user) throw new Error('Usuário não autenticado.')
  try {
    await updateEmail(user, email)
    await updateDoc(doc(db, 'users', user.uid), { email })
    await sendEmailVerification(user)
  } catch (error) {
    throw new Error(getAuthErrorMessage(error))
  }
}

/** Atualiza a senha. Requer re-autenticação recente. */
export async function updateUserPassword(newPassword: string) {
  const user = auth.currentUser
  if (!user) throw new Error('Usuário não autenticado.')
  try {
    await updatePassword(user, newPassword)
  } catch (error) {
    throw new Error(getAuthErrorMessage(error))
  }
}

/** Re-autentica o usuário com a senha atual. */
export async function reauthenticate(password: string) {
  const user = auth.currentUser
  if (!user?.email) throw new Error('Usuário não autenticado.')
  try {
    const credential = EmailAuthProvider.credential(user.email, password)
    await reauthenticateWithCredential(user, credential)
  } catch (error) {
    throw new Error(getAuthErrorMessage(error))
  }
}

/**
 * Faz upload da foto de perfil no Storage e atualiza
 * photoURL no Auth e no Firestore.
 */
export async function uploadProfilePhoto(
  file: File,
  onProgress?: (pct: number) => void
): Promise<string> {
  const user = auth.currentUser
  if (!user) throw new Error('Usuário não autenticado.')

  // Remove foto anterior se existir
  const oldUrl = user.photoURL
  if (oldUrl?.includes('firebase')) {
    try {
      await deleteObject(ref(storage, `avatars/${user.uid}`))
    } catch {
      // ignora se não existia
    }
  }

  const storageRef = ref(storage, `avatars/${user.uid}`)
  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
  })

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100))
      },
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref)
        await updateProfile(user, { photoURL: url })
        await updateDoc(doc(db, 'users', user.uid), { photoURL: url })
        resolve(url)
      }
    )
  })
}

/**
 * Exclui a conta do usuário:
 * 1. Re-autentica com a senha
 * 2. Deleta predictions do usuário
 * 3. Deleta tournament_predictions
 * 4. Deleta foto do Storage
 * 5. Deleta documento users/{uid}
 * 6. Exclui a conta no Firebase Auth
 */
export async function deleteAccount(password: string) {
  const user = auth.currentUser
  if (!user) throw new Error('Usuário não autenticado.')

  // Re-autenticação
  await reauthenticate(password)

  const batch = writeBatch(db)

  // Predictions
  const predsSnap = await getDocs(
    query(collection(db, 'predictions'), where('userId', '==', user.uid))
  )
  predsSnap.docs.forEach((d) => batch.delete(d.ref))

  // Tournament prediction
  batch.delete(doc(db, 'tournament_predictions', user.uid))

  // User doc
  batch.delete(doc(db, 'users', user.uid))

  await batch.commit()

  // Foto
  try {
    await deleteObject(ref(storage, `avatars/${user.uid}`))
  } catch {
    // ignora se não tinha foto
  }

  // Conta Auth
  await deleteUser(user)
}