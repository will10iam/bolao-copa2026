import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { useAuth } from '@/features/auth'
import styles from './AuthPages.module.css'

export function ForgotPasswordPage() {
  const { sendResetEmail } = useAuth()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await sendResetEmail(email)
      setSent(true)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  if (sent) {
    return (
      <div className={styles.form}>
        <h2 className={styles.title}>Verifique seu e-mail</h2>
        <p className={styles.footer}>
          Se houver uma conta para <strong>{email}</strong>, enviamos um link para redefinir sua
          senha.
        </p>
        <Link to="/login">
          <Button type="button" fullWidth variant="secondary">
            Voltar para o login
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Recuperar senha</h2>

      <p className={styles.footer}>
        Informe seu e-mail e enviaremos um link para redefinir sua senha.
      </p>

      <Input
        type="email"
        name="email"
        label="E-mail"
        placeholder="seu@email.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error ?? undefined}
        required
      />

      <Button type="submit" fullWidth isLoading={isLoading}>
        Enviar link de recuperação
      </Button>

      <p className={styles.footer}>
        <Link to="/login" className={styles.linkStrong}>
          Voltar para o login
        </Link>
      </p>
    </form>
  )
}
