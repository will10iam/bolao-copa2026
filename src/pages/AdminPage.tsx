import { useState } from 'react'
import { Button, Card, Modal } from '@/components/ui'
import { AdminMatchCard, MatchForm } from '@/features/admin'
import { useMatches } from '@/hooks/useMatches'
import { useAuth } from '@/features/auth'
import { auth } from '@/lib/firebase'
import { toast } from '@/store/toastStore'
import styles from './AdminPage.module.css'

async function callRecalcular(): Promise<void> {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('Não autenticado')

  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID
  const url = `https://southamerica-east1-${projectId}.cloudfunctions.net/recalcularPontos`

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export function AdminPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [isRecalculating, setIsRecalculating] = useState(false)
  const { matches, isLoading } = useMatches()
  const { appUser } = useAuth()

  if (appUser?.role !== 'admin') {
    return (
      <Card className={styles.denied}>
        <span aria-hidden="true">🔒</span>
        <p>Acesso restrito a administradores.</p>
      </Card>
    )
  }

  const open   = matches.filter((m) => !m.encerrado)
  const closed = matches.filter((m) => m.encerrado)

  async function handleRecalcular() {
    if (!confirm('Recalcular TODOS os pontos do bolão? Esta operação pode levar alguns segundos.')) return
    setIsRecalculating(true)
    try {
      await callRecalcular()
      toast.success('Pontos recalculados com sucesso!')
    } catch (err) {
      toast.error(`Erro: ${(err as Error).message}`)
    } finally {
      setIsRecalculating(false)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>Administração</h1>
          <div className={styles.headerActions}>
            <Button
              size="sm"
              variant="secondary"
              isLoading={isRecalculating}
              onClick={handleRecalcular}
            >
              🔄 Recalcular pontos
            </Button>
            <Button size="sm" onClick={() => setShowCreate(true)}>
              + Novo jogo
            </Button>
          </div>
        </div>
        <p className={styles.description}>
          Gerencie jogos, insira resultados e encerre partidas.
        </p>
      </header>

      {isLoading && (
        <Card>
          <p className={styles.loadingText}>Carregando jogos...</p>
        </Card>
      )}

      {!isLoading && (
        <>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              Jogos abertos
              <span className={styles.count}>{open.length}</span>
            </h2>
            {open.length === 0 ? (
              <p className={styles.empty}>Nenhum jogo aberto.</p>
            ) : (
              <div className={styles.list}>
                {open.map((match) => <AdminMatchCard key={match.id} match={match} />)}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              Jogos encerrados
              <span className={styles.count}>{closed.length}</span>
            </h2>
            {closed.length === 0 ? (
              <p className={styles.empty}>Nenhum jogo encerrado ainda.</p>
            ) : (
              <div className={styles.list}>
                {closed.map((match) => <AdminMatchCard key={match.id} match={match} />)}
              </div>
            )}
          </section>
        </>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)}>
        <MatchForm
          onSuccess={() => setShowCreate(false)}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </div>
  )
}
