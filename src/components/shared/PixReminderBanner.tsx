import { useAuthStore } from '@/store/authStore'
import { usePixModalStore } from '@/store/pixModalStore'
import type { AppUser } from '@/types'
import styles from './PixReminderBanner.module.css'

export function PixReminderBanner() {
  const appUser = useAuthStore((s) => s.appUser)
  const open = usePixModalStore((s) => s.open)

  const notAnswered =
    appUser &&
    (appUser as AppUser & { aceitaPix?: boolean | null }).aceitaPix == null

  if (!notAnswered) return null

  return (
    <button className={styles.banner} onClick={open} type="button">
      <span className={styles.icon} aria-hidden="true">💸</span>
      <span className={styles.text}>
        Você ainda não respondeu sobre o prêmio em Pix.{' '}
        <strong>Clique para responder.</strong>
      </span>
    </button>
  )
}
