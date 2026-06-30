import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Modal, Button } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import styles from './PixModal.module.css'

interface PixModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PixModal({ isOpen, onClose }: PixModalProps) {
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const [isLoading, setIsLoading] = useState<'sim' | 'nao' | null>(null)

  async function handleAnswer(aceita: boolean) {
    if (!firebaseUser) return
    setIsLoading(aceita ? 'sim' : 'nao')
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        aceitaPix: aceita,
      })
      toast.success(aceita ? '💸 Voto registrado — boa sorte!' : 'Resposta registrada!')
      onClose()
    } catch {
      toast.error('Erro ao salvar resposta. Tente novamente.')
    } finally {
      setIsLoading(null)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={() => {}}>
      <div className={styles.wrapper}>
        <span className={styles.emoji} aria-hidden="true">💸</span>

        <h2 className={styles.title}>Uma pergunta rápida</h2>

        <p className={styles.question}>
          Aceita premiar o campeão do bolão com um <strong>Pix de R$&nbsp;10,00</strong>?
        </p>

        <p className={styles.hint}>
          Sua resposta ficará visível no ranking para todos os participantes.
        </p>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => handleAnswer(false)}
            isLoading={isLoading === 'nao'}
            disabled={isLoading !== null}
          >
            ❌ Não aceito
          </Button>
          <Button
            fullWidth
            onClick={() => handleAnswer(true)}
            isLoading={isLoading === 'sim'}
            disabled={isLoading !== null}
          >
            💸 Sim, aceito!
          </Button>
        </div>
      </div>
    </Modal>
  )
}
