import { usePrize } from '@/hooks/usePrize'
import { Skeleton } from '@/components/ui'
import styles from './PrizeBanner.module.css'

export function PrizeBanner() {
  const { prize, simCount, isLoading } = usePrize()

  return (
    <div className={styles.banner}>
      <div className={styles.left}>
        <span className={styles.icon} aria-hidden="true">🏆</span>
        <div className={styles.info}>
          <span className={styles.label}>Prêmio atual do bolão</span>
          <span className={styles.sub}>
            {isLoading
              ? '...'
              : `${simCount} participante${simCount !== 1 ? 's' : ''} confirmado${simCount !== 1 ? 's' : ''} no Pix`}
          </span>
        </div>
      </div>
      <div className={styles.value}>
        {isLoading ? (
          <Skeleton width={80} height={28} />
        ) : (
          <span className={styles.prize}>
            R$&nbsp;{prize.toLocaleString('pt-BR')},00
          </span>
        )}
      </div>
    </div>
  )
}
