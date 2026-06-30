import { Card } from '@/components/ui'
import styles from './PlaceholderPage.module.css'

interface PlaceholderPageProps {
  title: string
  description: string
  emoji: string
}

export function PlaceholderPage({ title, description, emoji }: PlaceholderPageProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </header>

      <Card className={styles.placeholder}>
        <span className={styles.emoji} aria-hidden="true">{emoji}</span>
        <p className={styles.placeholderText}>
          Esta tela será implementada nas próximas fases.
        </p>
      </Card>
    </div>
  )
}
