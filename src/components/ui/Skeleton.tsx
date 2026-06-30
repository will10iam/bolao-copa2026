import { clsx } from 'clsx'
import styles from './Skeleton.module.css'

export interface SkeletonProps {
  width?: string | number
  height?: string | number
  variant?: 'text' | 'circle' | 'rect'
  className?: string
}

export function Skeleton({ width, height, variant = 'rect', className }: SkeletonProps) {
  return (
    <div
      className={clsx(styles.skeleton, styles[variant], className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}

/** Pre-built skeleton matching the GameCard layout (DESIGN.md). */
export function GameCardSkeleton() {
  return (
    <div className={styles.cardSkeleton}>
      <div className={styles.cardSkeletonRow}>
        <Skeleton variant="circle" width={28} height={28} />
        <Skeleton variant="text" width="40%" height={16} />
        <Skeleton variant="circle" width={28} height={28} />
      </div>
      <Skeleton variant="text" width="50%" height={12} />
      <Skeleton variant="rect" width="100%" height={44} />
      <Skeleton variant="rect" width="100%" height={40} />
    </div>
  )
}

/** Pre-built skeleton matching a ranking row. */
export function RankingRowSkeleton() {
  return (
    <div className={styles.rowSkeleton}>
      <Skeleton variant="text" width={28} height={16} />
      <Skeleton variant="circle" width={32} height={32} />
      <Skeleton variant="text" width="40%" height={16} />
      <Skeleton variant="text" width={48} height={16} />
    </div>
  )
}
