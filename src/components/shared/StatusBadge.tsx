import { clsx } from 'clsx'
import styles from './StatusBadge.module.css'

export type StatusBadgeVariant = 'open' | 'closed' | 'saved'

const LABELS: Record<StatusBadgeVariant, string> = {
  open: 'Aberto',
  closed: 'Encerrado',
  saved: 'Palpite salvo',
}

const ICONS: Record<StatusBadgeVariant, string> = {
  open: '🟢',
  closed: '🔒',
  saved: '✓',
}

export function StatusBadge({ variant }: { variant: StatusBadgeVariant }) {
  return (
    <span className={clsx(styles.badge, styles[variant])}>
      <span aria-hidden="true">{ICONS[variant]}</span>
      {LABELS[variant]}
    </span>
  )
}
