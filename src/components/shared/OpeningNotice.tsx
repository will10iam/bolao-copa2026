import { isBolaoOpen, BOLAO_OPEN_DATE } from '@/config/bolao'
import styles from './OpeningNotice.module.css'

function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
}

export function OpeningNotice() {
  if (isBolaoOpen()) return null

  return (
    <div className={styles.notice}>
      <span className={styles.icon} aria-hidden="true">🔒</span>
      <div className={styles.content}>
        <strong className={styles.title}>Palpites ainda não liberados</strong>
        <p className={styles.text}>
          Os palpites serão liberados em{' '}
          <strong>{formatDate(BOLAO_OPEN_DATE)}</strong>.
          Você já pode explorar o app, ver os jogos e as regras.
        </p>
      </div>
    </div>
  )
}
