import { clsx } from 'clsx'
import styles from './UserAvatar.module.css'

interface UserAvatarProps {
  nome: string
  photoURL?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export function UserAvatar({ nome, photoURL, size = 'md', className }: UserAvatarProps) {
  const initial = nome?.charAt(0)?.toUpperCase() ?? '?'

  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={`Foto de ${nome}`}
        className={clsx(styles.avatar, styles[size], className)}
      />
    )
  }

  return (
    <div
      className={clsx(styles.avatar, styles.fallback, styles[size], className)}
      aria-hidden="true"
    >
      {initial}
    </div>
  )
}
