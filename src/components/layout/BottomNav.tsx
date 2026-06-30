import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { NAV_ITEMS, ADMIN_NAV_ITEM } from './navItems'
import styles from './BottomNav.module.css'

export function BottomNav() {
  const appUser = useAuthStore((s) => s.appUser)
  const items = appUser?.role === 'admin' ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS

  return (
    <nav className={styles.nav} aria-label="Navegação principal">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => clsx(styles.item, isActive && styles.active)}
        >
          <span className={styles.icon} aria-hidden="true">{item.icon}</span>
          <span className={styles.label}>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
