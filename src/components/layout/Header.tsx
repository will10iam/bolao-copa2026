import { useAuthStore } from '@/store/authStore'
import styles from './Header.module.css'

export function Header() {
  const appUser = useAuthStore((s) => s.appUser)

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span aria-hidden="true">⚽</span>
        <span>
          Bolão <strong>Copa 2026</strong>
        </span>
      </div>

      {appUser && (
        <div className={styles.points}>
          <span className={styles.pointsValue}>{appUser.pontuacaoTotal}</span>
          <span className={styles.pointsLabel}>pts</span>
        </div>
      )}
    </header>
  )
}
