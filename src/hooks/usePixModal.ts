import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { usePixModalStore } from '@/store/pixModalStore'
import type { AppUser } from '@/types'

function isNotAnswered(appUser: AppUser | null): boolean {
  if (!appUser) return false
  return (appUser as AppUser & { aceitaPix?: boolean | null }).aceitaPix == null
}

/** Chave de sessão — fallback em memória para Safari iOS private mode. */
let shownThisSession = false

function markShown() {
  shownThisSession = true
  try { sessionStorage.setItem('bolao_pix_shown', '1') } catch { /* bloqueado */ }
}

function wasShown(): boolean {
  if (shownThisSession) return true
  try { return sessionStorage.getItem('bolao_pix_shown') === '1' } catch { return false }
}

export function usePixModal() {
  const appUser = useAuthStore((s) => s.appUser)
  const { isOpen, open, close } = usePixModalStore()
  const didTrigger = useRef(false)

  // Abre automaticamente uma vez por sessão quando o usuário carrega
  useEffect(() => {
    if (didTrigger.current) return
    if (!appUser) return
    if (!isNotAnswered(appUser)) return
    if (wasShown()) return

    didTrigger.current = true
    markShown()
    // Pequeno delay para garantir que o router já renderizou
    setTimeout(() => open(), 300)
  }, [appUser?.uid])

  // Fecha quando o usuário responde
  useEffect(() => {
    if (!isNotAnswered(appUser) && isOpen) close()
  }, [appUser])

  return {
    showPixModal: isOpen && isNotAnswered(appUser),
    closePixModal: close,
    reopenPixModal: open,
  }
}
