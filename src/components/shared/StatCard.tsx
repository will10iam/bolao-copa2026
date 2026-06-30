import { Card, Skeleton } from '@/components/ui'
import styles from './StatCard.module.css'

interface StatCardProps {
  icon: string
  label: string
  value: string | number
  isLoading?: boolean
}

export function StatCard({ icon, label, value, isLoading }: StatCardProps) {
  return (
    <Card className={styles.card}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <div className={styles.content}>
        <span className={styles.label}>{label}</span>
        {isLoading ? (
          <Skeleton width={48} height={28} />
        ) : (
          <span className={styles.value}>{value}</span>
        )}
      </div>
    </Card>
  )
}
