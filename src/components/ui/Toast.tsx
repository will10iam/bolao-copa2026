import { clsx } from 'clsx'
import { useToastStore } from '@/store/toastStore'
import styles from './Toast.module.css'

const ICONS: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
}

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore()

  if (toasts.length === 0) return null

  return (
    <div className={styles.container} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={clsx(styles.toast, styles[t.variant])}>
          <span className={styles.icon} aria-hidden="true">
            {ICONS[t.variant]}
          </span>
          <span className={styles.message}>{t.message}</span>
          <button
            className={styles.close}
            onClick={() => dismiss(t.id)}
            aria-label="Fechar notificação"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
