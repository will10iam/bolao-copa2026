import styles from './TeamBadge.module.css'

export function TeamBadge({ escudo }: { escudo: string }) {
  const isUrl = escudo.startsWith('http')

  if (isUrl) {
    return <img src={escudo} alt="" className={styles.image} loading="lazy" />
  }

  return (
    <span className={styles.emoji} aria-hidden="true">
      {escudo || '🏳️'}
    </span>
  )
}
