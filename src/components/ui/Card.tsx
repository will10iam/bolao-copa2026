import { type HTMLAttributes, forwardRef } from 'react'
import { clsx } from 'clsx'
import styles from './Card.module.css'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ interactive = false, padding = 'md', className, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          styles.card,
          styles[`padding-${padding}`],
          interactive && styles.interactive,
          className
        )}
        {...rest}
      />
    )
  }
)

Card.displayName = 'Card'
