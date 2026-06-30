import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <span className={styles.emoji} aria-hidden="true">⚽</span>
      <h1 className={styles.title}>404</h1>
      <p className={styles.description}>Página não encontrada.</p>
      <Link to="/">
        <Button>Voltar ao início</Button>
      </Link>
    </div>
  )
}
