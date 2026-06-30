import { clsx } from 'clsx'
import styles from './ScoreInput.module.css'

export interface ScoreInputProps {
  value: number | null
  onChange: (value: number) => void
  disabled?: boolean
  label: string
}

export function ScoreInput({ value, onChange, disabled, label }: ScoreInputProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    if (raw === '') {
      onChange(0)
      return
    }
    const parsed = Number(raw)
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 99) {
      onChange(parsed)
    }
  }

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={99}
      value={value ?? ''}
      onChange={handleChange}
      disabled={disabled}
      aria-label={label}
      className={clsx(styles.input, disabled && styles.disabled)}
    />
  )
}
