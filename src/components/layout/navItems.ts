export interface NavItem {
  to: string
  label: string
  icon: string
  adminOnly?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: '🏠' },
  { to: '/jogos', label: 'Jogos', icon: '⚽' },
  { to: '/ranking', label: 'Ranking', icon: '🏆' },
  { to: '/palpite-copa', label: 'Palpite Copa', icon: '🎯' },
  { to: '/regras', label: 'Regras', icon: '📋' },
  { to: '/perfil', label: 'Perfil', icon: '👤' },
]

export const ADMIN_NAV_ITEM: NavItem = {
  to: '/admin',
  label: 'Admin',
  icon: '⚙️',
  adminOnly: true,
}
