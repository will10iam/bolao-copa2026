import { useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'
import {
  getAuthErrorMessage,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
} from '@/lib/authService'

export function useAuth() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const appUser = useAuthStore((s) => s.appUser)
  const isLoading = useAuthStore((s) => s.isLoading)

  const login = useCallback(async (email: string, password: string) => {
    try {
      await loginUser(email, password)
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }, [])

  const register = useCallback(async (nome: string, email: string, password: string) => {
    try {
      await registerUser(nome, email, password)
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
  }, [])

  const sendResetEmail = useCallback(async (email: string) => {
    try {
      await resetPassword(email)
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }, [])

  return {
    firebaseUser,
    appUser,
    isAuthenticated: !!firebaseUser,
    isAdmin: appUser?.role === 'admin',
    isLoading,
    login,
    register,
    logout,
    sendResetEmail,
  }
}
