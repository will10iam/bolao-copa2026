import { TeamBadge } from './TeamBadge'
import { formatMatchDateTime } from '@/utils/date'
import type { Match } from '@/types'
import styles from './GameRow.module.css'

export function GameRow({ match }: { match: Match }) {
  return (
    <div className={styles.row}>
      <div className={styles.teams}>
        <TeamBadge escudo={match.timeCasa.escudo}  />
        <span className={styles.sigla}>{match.timeCasa.sigla}</span>
        <span className={styles.vs}>x</span>
        <span className={styles.sigla}>{match.timeFora.sigla}</span>
        <TeamBadge escudo={match.timeFora.escudo}  />
      </div>
      <div className={styles.meta}>
        <span className={styles.fase}>{match.fase}</span>
        <span className={styles.date}>{formatMatchDateTime(match.dataHora)}</span>
      </div>
    </div>
  )
}
