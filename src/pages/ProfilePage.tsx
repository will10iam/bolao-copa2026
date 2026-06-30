import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input, Modal } from '@/components/ui'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { useAuth } from '@/features/auth'
import { useTournamentPrediction } from '@/hooks/useTournamentPrediction'
import { usePredictions } from '@/hooks/usePredictions'
import { useRanking } from '@/hooks/useRanking'
import {
  updateUserName,
  updateUserEmail,
  updateUserPassword,
  uploadProfilePhoto,
  deleteAccount,
  reauthenticate,
} from '@/lib/profileService'
import { toast } from '@/store/toastStore'
import { logoutUser } from '@/lib/authService'
import styles from './ProfilePage.module.css'

export function ProfilePage() {
  const { appUser, firebaseUser } = useAuth()
  const { prediction: tournamentPred } = useTournamentPrediction()
  const { predictionsByMatch } = usePredictions()
  const { ranking } = useRanking()
  const navigate = useNavigate()

  // Nome
  const [nome, setNome] = useState(appUser?.nome ?? '')
  const [isSavingNome, setIsSavingNome] = useState(false)

  // Email
  const [email, setEmail] = useState(appUser?.email ?? '')
  const [isSavingEmail, setIsSavingEmail] = useState(false)

  // Senha
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // Foto
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)

  // Excluir conta
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const myPosition = ranking.find((r) => r.uid === firebaseUser?.uid)?.position
  const predictionsCount = Object.keys(predictionsByMatch).length

  async function handleSaveNome() {
    if (!nome.trim() || nome === appUser?.nome) return
    setIsSavingNome(true)
    try {
      await updateUserName(nome.trim())
      toast.success('Nome atualizado')
    } catch {
      toast.error('Erro ao atualizar nome')
    } finally {
      setIsSavingNome(false)
    }
  }

  async function handleSaveEmail() {
    if (!email.trim() || email === appUser?.email) return
    setIsSavingEmail(true)
    try {
      await updateUserEmail(email.trim())
      toast.success('E-mail atualizado. Verifique sua caixa de entrada.')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setIsSavingEmail(false)
    }
  }

  async function handleSavePassword() {
    setPasswordError('')
    if (newPassword.length < 6) { setPasswordError('A senha deve ter no mínimo 6 caracteres.'); return }
    if (newPassword !== confirmPassword) { setPasswordError('As senhas não coincidem.'); return }
    setIsSavingPassword(true)
    try {
      await reauthenticate(currentPassword)
      await updateUserPassword(newPassword)
      toast.success('Senha atualizada')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (err) {
      setPasswordError((err as Error).message)
    } finally {
      setIsSavingPassword(false)
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('A foto deve ter no máximo 2MB.'); return }
    if (!file.type.startsWith('image/')) { toast.error('Selecione uma imagem válida.'); return }
    setUploadProgress(0)
    try {
      await uploadProfilePhoto(file, setUploadProgress)
      toast.success('Foto atualizada')
    } catch {
      toast.error('Erro ao enviar foto')
    } finally {
      setUploadProgress(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleDeleteAccount() {
    setDeleteError('')
    if (!deletePassword) { setDeleteError('Informe sua senha para confirmar.'); return }
    setIsDeleting(true)
    try {
      await deleteAccount(deletePassword)
      toast.info('Conta excluída.')
      navigate('/login', { replace: true })
    } catch (err) {
      setDeleteError((err as Error).message)
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleLogout() {
    await logoutUser()
    toast.info('Você saiu da sua conta')
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Perfil</h1>
      </header>

      {/* Avatar + Stats */}
      <Card className={styles.heroCard}>
        <div className={styles.avatarSection}>
          <div className={styles.avatarWrapper}>
            <UserAvatar nome={appUser?.nome ?? ''} photoURL={appUser?.photoURL} size="xl" />
            <button
              className={styles.changePhotoBtn}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadProgress !== null}
              aria-label="Alterar foto"
            >
              {uploadProgress !== null ? `${uploadProgress}%` : '📷'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className={styles.hiddenInput}
              onChange={handlePhotoChange}
            />
          </div>
          <div className={styles.heroInfo}>
            <p className={styles.heroName}>{appUser?.nome}</p>
            <p className={styles.heroEmail}>{appUser?.email}</p>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{appUser?.pontuacaoTotal ?? 0}</span>
            <span className={styles.statLabel}>Pontos</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{myPosition ? `${myPosition}º` : '—'}</span>
            <span className={styles.statLabel}>Posição</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{appUser?.exactScores ?? 0}</span>
            <span className={styles.statLabel}>Exatos</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{predictionsCount}</span>
            <span className={styles.statLabel}>Palpites</span>
          </div>
        </div>
      </Card>

      {/* Palpite Especial */}
      {tournamentPred && (
        <Card>
          <h2 className={styles.sectionTitle}>🎯 Meu Palpite Especial</h2>
          <div className={styles.tournamentGrid}>
            <div className={styles.tournamentItem}>
              <span className={styles.tournamentIcon}>🏆</span>
              <span className={styles.tournamentLabel}>Campeão</span>
              <span className={styles.tournamentValue}>{tournamentPred.campeao}</span>
            </div>
            <div className={styles.tournamentItem}>
              <span className={styles.tournamentIcon}>🥈</span>
              <span className={styles.tournamentLabel}>Vice</span>
              <span className={styles.tournamentValue}>{tournamentPred.viceCampeao}</span>
            </div>
            <div className={styles.tournamentItem}>
              <span className={styles.tournamentIcon}>👟</span>
              <span className={styles.tournamentLabel}>Artilheiro</span>
              <span className={styles.tournamentValue}>{tournamentPred.artilheiro}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Editar Nome */}
      <Card>
        <h2 className={styles.sectionTitle}>Editar nome</h2>
        <div className={styles.fieldRow}>
          <Input
            label="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
          />
          <Button
            onClick={handleSaveNome}
            isLoading={isSavingNome}
            disabled={!nome.trim() || nome === appUser?.nome}
            size="sm"
          >
            Salvar
          </Button>
        </div>
      </Card>

      {/* Editar E-mail */}
      <Card>
        <h2 className={styles.sectionTitle}>Editar e-mail</h2>
        <div className={styles.fieldRow}>
          <Input
            type="email"
            label="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            helperText="Um e-mail de verificação será enviado ao novo endereço."
          />
          <Button
            onClick={handleSaveEmail}
            isLoading={isSavingEmail}
            disabled={!email.trim() || email === appUser?.email}
            size="sm"
          >
            Salvar
          </Button>
        </div>
      </Card>

      {/* Trocar Senha */}
      <Card>
        <h2 className={styles.sectionTitle}>Trocar senha</h2>
        <div className={styles.formStack}>
          <Input
            type="password"
            label="Senha atual"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
          <Input
            type="password"
            label="Nova senha"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
          />
          <Input
            type="password"
            label="Confirmar nova senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
            error={passwordError || undefined}
          />
          <Button
            onClick={handleSavePassword}
            isLoading={isSavingPassword}
            disabled={!currentPassword || !newPassword || !confirmPassword}
          >
            Atualizar senha
          </Button>
        </div>
      </Card>

      {/* Logout */}
      <Button variant="secondary" fullWidth onClick={handleLogout}>
        Sair da conta
      </Button>

      {/* Excluir conta */}
      <button className={styles.deleteLink} onClick={() => setShowDeleteModal(true)}>
        Excluir minha conta
      </button>

      {/* Modal de exclusão */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <div className={styles.deleteModal}>
          <span className={styles.deleteEmoji} aria-hidden="true">⚠️</span>
          <h3 className={styles.deleteTitle}>Excluir conta</h3>
          <p className={styles.deleteText}>
            Esta ação é <strong>irreversível</strong>. Todos os seus palpites e pontuações
            serão perdidos permanentemente.
          </p>
          <Input
            type="password"
            label="Confirme sua senha"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="••••••••"
            error={deleteError || undefined}
            autoComplete="current-password"
          />
          <div className={styles.deleteActions}>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              isLoading={isDeleting}
              onClick={handleDeleteAccount}
            >
              Excluir conta
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
