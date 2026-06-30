import { useEffect, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { onSnapshot, doc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import type { AppUser } from '@/types'

interface AuthProviderProps {
  children: ReactNode
}

/**
 * Mantém o authStore sincronizado com:
 * - Estado de sessão do Firebase Auth (onAuthStateChanged)
 * - Documento users/{uid} no Firestore, em tempo real (onSnapshot),
 *   para refletir pontuação e role atualizados sem precisar recarregar.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const setFirebaseUser = useAuthStore((s) => s.setFirebaseUser)
  const setAppUser = useAuthStore((s) => s.setAppUser)
  const setLoading = useAuthStore((s) => s.setLoading)

  useEffect(() => {
    let unsubUserDoc: (() => void) | undefined

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setFirebaseUser(firebaseUser)

      // Limpa listener anterior do documento do usuário
      unsubUserDoc?.()
      unsubUserDoc = undefined

      if (!firebaseUser) {
        setAppUser(null)
        setLoading(false)
        return
      }

      unsubUserDoc = onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snap) => {
          setAppUser(snap.exists() ? (snap.data() as AppUser) : null)
          setLoading(false)
        },
        () => {
          setAppUser(null)
          setLoading(false)
        }
      )
    })

    return () => {
      unsubAuth()
      unsubUserDoc?.()
    }
  }, [setFirebaseUser, setAppUser, setLoading])

  return <>{children}</>
}
