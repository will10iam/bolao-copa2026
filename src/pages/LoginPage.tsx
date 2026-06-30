import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { useAuth } from '@/features/auth'
import { toast } from '@/store/toastStore'
import styles from './AuthPages.module.css'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await login(email, password)
      toast.success('Login realizado')
      navigate(from, { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Entrar</h2>

      <Input
        type="email"
        name="email"
        label="E-mail"
        placeholder="seu@email.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        type="password"
        name="password"
        label="Senha"
        placeholder="••••••••"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={error ?? undefined}
        required
      />

      <Link to="/recuperar-senha" className={styles.link}>
        Esqueci minha senha
      </Link>

      <Button type="submit" fullWidth isLoading={isLoading}>
        Entrar
      </Button>

      <p className={styles.footer}>
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className={styles.linkStrong}>
          Criar conta
        </Link>
      </p>
    </form>
  )
}
