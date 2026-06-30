import { type SelectHTMLAttributes, forwardRef, useId } from 'react'
import { clsx } from 'clsx'
import styles from './Select.module.css'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, id, className, children, ...rest }, ref) => {
    const generatedId = useId()
    const selectId = id ?? generatedId
    const helperId = `${selectId}-helper`
    const errorId = `${selectId}-error`

    return (
      <div className={clsx(styles.field, className)}>
        {label && (
          <label htmlFor={selectId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={clsx(styles.selectWrapper, error && styles.hasError)}>
          <select
            ref={ref}
            id={selectId}
            className={styles.select}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            {...rest}
          >
            {children}
          </select>
          <span className={styles.chevron} aria-hidden="true">▾</span>
        </div>
        {error && (
          <p id={errorId} className={styles.errorText} role="alert">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className={styles.helperText}>
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'
