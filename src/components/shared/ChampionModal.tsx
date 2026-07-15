import { useEffect, useState } from 'react'
import { Modal, Button } from '@/components/ui'
import { UserAvatar } from './UserAvatar'
import { useUserRecentPredictions } from '@/hooks/useUserRecentPredictions'
import { useMatches } from '@/hooks/useMatches'
import { usePrize } from '@/hooks/usePrize'
import { sendCongrats, alreadyCongratulated, type CongratEntry } from '@/lib/congratsService'
import { onNewCongrats } from '@/lib/congratsService'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import type { RankingEntry } from '@/hooks/useRanking'
import type { AppUser } from '@/types'
import styles from './ChampionModal.module.css'

interface ChampionModalProps {
  champion: RankingEntry
  isOpen: boolean
  onClose: () => void
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export function ChampionModal({ champion, isOpen, onClose }: ChampionModalProps) {
  const appUser = useAuthStore((s) => s.appUser) as (AppUser & { uid: string }) | null
  const { predictions } = useUserRecentPredictions(isOpen ? champion.uid : null)
  const { matches } = useMatches()
  const { prize } = usePrize()

  const [alreadySent, setAlreadySent] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [congratsList, setCongratsList] = useState<CongratEntry[]>([])

  const isChampion = appUser?.uid === champion.uid
  const photoURL = (champion as AppUser & { photoURL?: string | null }).photoURL

  const matchMap = Object.fromEntries(matches.map((m) => [m.id, m]))
  const encerrados = predictions.filter((p) => matchMap[p.matchId]?.encerrado)
  const exactos = encerrados.filter((p) => p.pontos === 10).length
  const winners = encerrados.filter((p) => p.pontos === 5).length

  // Escuta parabéns em tempo real
  useEffect(() => {
    if (!isOpen) return
    const unsub = onNewCongrats(champion.uid, setCongratsList)
    return unsub
  }, [champion.uid, isOpen])

  // Verifica se o usuário já parabenizou
  useEffect(() => {
    if (!isOpen || !appUser || isChampion) return
    alreadyCongratulated(champion.uid, appUser.uid).then(setAlreadySent)
  }, [isOpen, champion.uid, appUser?.uid])

  async function handleCongrats() {
    if (!appUser) return
    setIsSending(true)
    try {
      await sendCongrats(champion.uid, appUser.uid, appUser.nome)
      setAlreadySent(true)
      toast.success(`🎉 Parabéns enviados para ${champion.nome}!`)
    } catch {
      toast.error('Erro ao enviar parabéns')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.wrapper}>

        {/* Confetes animados */}
        <div className={styles.confetti} aria-hidden="true">
          {['🎊', '🏆', '🎉', '⭐', '🥇', '🎊', '✨', '🎉'].map((e, i) => (
            <span key={i} className={styles.confettiItem} style={{ animationDelay: `${i * 0.15}s` }}>
              {e}
            </span>
          ))}
        </div>

        {/* Header */}
        <div className={styles.header}>
          <p className={styles.subtitle}>🏆 Campeão do Bolão Copa 2026</p>
          <UserAvatar nome={champion.nome} photoURL={photoURL} size="xl" className={styles.avatar} />
          <h2 className={styles.name}>{champion.nome}</h2>
          <p className={styles.congrats}>
            {isChampion
              ? 'Parabéns, você é o grande campeão! 🎉'
              : `${champion.nome} é o grande campeão do bolão!`}
          </p>
        </div>

        {/* Stats */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{champion.pontuacaoTotal}</span>
            <span className={styles.statLabel}>Pontos</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{exactos}</span>
            <span className={styles.statLabel}>Exatos</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{winners}</span>
            <span className={styles.statLabel}>Vencedores</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statValue}>{predictions.length}</span>
            <span className={styles.statLabel}>Palpites</span>
          </div>
        </div>

        {/* Prêmio */}
        <div className={styles.prize}>
          <span className={styles.prizeIcon} aria-hidden="true">💸</span>
          <div className={styles.prizeInfo}>
            <span className={styles.prizeLabel}>Prêmio em Pix</span>
            <span className={styles.prizeValue}>R$ {prize.toLocaleString('pt-BR')},00</span>
          </div>
        </div>

        {/* Parabéns enviados */}
        {congratsList.length > 0 && (
          <div className={styles.congratsList}>
            <p className={styles.congratsTitle}>
              🎊 {congratsList.length} pessoa{congratsList.length > 1 ? 's' : ''} parabenizou{congratsList.length > 1 ? 'ram' : ''}!
            </p>
            <div className={styles.congratsNames}>
              {congratsList.slice(0, 5).map((c) => (
                <span key={c.fromUid} className={styles.congratsName}>{c.fromName}</span>
              ))}
              {congratsList.length > 5 && (
                <span className={styles.congratsMore}>+{congratsList.length - 5} mais</span>
              )}
            </div>
          </div>
        )}

        {/* Botão parabenizar — só para outros usuários */}
        {!isChampion && (
          <Button
            fullWidth
            onClick={handleCongrats}
            isLoading={isSending}
            disabled={alreadySent}
            variant={alreadySent ? 'secondary' : 'primary'}
          >
            {alreadySent ? '✓ Parabéns enviados!' : '🏆 Parabenizar o Campeão'}
          </Button>
        )}

        <button className={styles.closeBtn} onClick={onClose}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}
