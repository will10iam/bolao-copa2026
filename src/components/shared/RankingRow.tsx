import { clsx } from 'clsx'
import { UserAvatar } from './UserAvatar'
import type { RankingEntry } from '@/hooks/useRanking'
import type { AppUser } from '@/types'
import styles from './RankingRow.module.css'

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface RankingRowProps {
  entry: RankingEntry
  highlight?: boolean
  onClick?: () => void
}

export function RankingRow({ entry, highlight, onClick }: RankingRowProps) {
  const medal = MEDALS[entry.position]
  const aceitaPix = (entry as AppUser & { aceitaPix?: boolean | null }).aceitaPix
  const photoURL = (entry as AppUser & { photoURL?: string | null }).photoURL

  return (
    <button
      className={clsx(styles.row, highlight && styles.highlight, onClick && styles.clickable)}
      onClick={onClick}
      type="button"
    >
      <div className={styles.position}>
        {medal
          ? <span aria-hidden="true" className={styles.medal}>{medal}</span>
          : <span className={styles.positionNumber}>{entry.position}</span>}
      </div>

      <UserAvatar nome={entry.nome} photoURL={photoURL} size="sm" />

      <div className={styles.nameGroup}>
        <span className={styles.name}>{entry.nome}</span>
        {aceitaPix === true && (
          <span className={styles.pixBadge} title="Aceita o Pix">💸</span>
        )}
        {aceitaPix === false && (
          <span className={styles.noPixBadge}>✕ pix</span>
        )}
      </div>

      <span className={styles.points}>{entry.pontuacaoTotal}</span>
    </button>
  )
}
