import { Outlet } from 'react-router-dom'
import styles from './AuthLayout.module.css'

export function AuthLayout() {
  return (
    <div className={styles.shell}>
      <div className={styles.panel}>
        <div className={styles.brand}>
          <span className={styles.brandIcon} aria-hidden="true">⚽</span>
          <h1 className={styles.brandTitle}>
            Bolão <strong>Copa 2026</strong>
          </h1>
          <p className={styles.brandSubtitle}>
            Faça seus palpites, suba no ranking e dispute o título.
          </p>
        </div>
        <div className={styles.card}>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
