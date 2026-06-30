import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { useAuth } from '@/features/auth'
import { toast } from '@/store/toastStore'
import styles from './AuthPages.module.css'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ nome?: string; password?: string; form?: string }>({})
  const [isLoading, setIsLoading] = useState(false)

  function validate() {
    const next: typeof errors = {}
    if (nome.trim().length < 2) next.nome = 'Informe seu nome completo.'
    if (password.length < 6) next.password = 'A senha deve ter no mínimo 6 caracteres.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    try {
      await register(nome.trim(), email, password)
      toast.success('Cadastro realizado')
      navigate('/', { replace: true })
    } catch (err) {
      setErrors({ form: (err as Error).message })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Criar conta</h2>

      <Input
        type="text"
        name="nome"
        label="Nome"
        placeholder="Seu nome"
        autoComplete="name"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        error={errors.nome}
        required
      />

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
        placeholder="Mínimo 6 caracteres"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password ?? errors.form}
        required
      />

      <Button type="submit" fullWidth isLoading={isLoading}>
        Criar conta
      </Button>

      <p className={styles.footer}>
        Já tem conta?{' '}
        <Link to="/login" className={styles.linkStrong}>
          Entrar
        </Link>
      </p>
    </form>
  )
}
