import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { NAV_ITEMS, ADMIN_NAV_ITEM } from './navItems'
import styles from './Sidebar.module.css'

export function Sidebar() {
  const appUser = useAuthStore((s) => s.appUser)
  const items = appUser?.role === 'admin' ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon} aria-hidden="true">⚽</span>
        <span className={styles.brandText}>
          Bolão <strong>Copa 2026</strong>
        </span>
      </div>

      <nav className={styles.nav} aria-label="Navegação principal">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => clsx(styles.navItem, isActive && styles.active)}
          >
            <span className={styles.navIcon} aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {appUser && (
        <div className={styles.userCard}>
          <UserAvatar nome={appUser.nome} photoURL={appUser.photoURL} size="md" />
          <div className={styles.userInfo}>
            <span className={styles.userName}>{appUser.nome}</span>
            <span className={styles.userPoints}>{appUser.pontuacaoTotal} pts</span>
          </div>
        </div>
      )}
    </aside>
  )
}
