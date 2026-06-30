import { useEffect, useState } from 'react'
import styles from './InstallBanner.module.css'

type Platform = 'android' | 'ios' | 'other'

function detectPlatform(): Platform {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  return 'other'
}

function isInstalledPWA(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

const DISMISS_KEY = 'bolao_install_banner_dismissed'

export function InstallBanner() {
  const [visible, setVisible] = useState(false)
  const [platform, setPlatform] = useState<Platform>('other')
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    if (isInstalledPWA()) return // já instalado, não mostra
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return
    } catch { /* noop */ }

    const p = detectPlatform()
    setPlatform(p)
    // Mostra para Android e iOS (mobile)
    if (p === 'android' || p === 'ios') setVisible(true)
  }, [])

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, '1') } catch { /* noop */ }
    setVisible(false)
  }

  if (!visible) return null

  const steps =
    platform === 'android'
      ? [
          'Toque nos 3 pontinhos (⋮) no canto superior direito do Chrome',
          'Selecione "Adicionar à tela inicial"',
          'Confirme tocando em "Adicionar"',
        ]
      : [
          'Toque no ícone de compartilhar (□↑) na barra inferior do Safari',
          'Role a lista e toque em "Adicionar à Tela de Início"',
          'Confirme tocando em "Adicionar"',
        ]

  const platformLabel = platform === 'android' ? 'Android' : 'iPhone/iPad'
  const browserLabel  = platform === 'android' ? 'Chrome' : 'Safari'

  return (
    <div className={styles.banner}>
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden="true">📲</span>
        <div className={styles.content}>
          <strong className={styles.title}>
            Instale o Bolão Copa no seu {platformLabel}!
          </strong>
          <p className={styles.subtitle}>
            Acesse mais rápido, receba notificações e use como app.
            {platform === 'ios' && ' Abra no Safari para instalar.'}
          </p>
        </div>
        <button
          className={styles.closeBtn}
          onClick={dismiss}
          aria-label="Fechar"
        >
          ✕
        </button>
      </div>

      <button
        className={styles.stepsToggle}
        onClick={() => setShowSteps((s) => !s)}
      >
        {showSteps ? 'Ocultar instruções' : `Como instalar no ${browserLabel} ›`}
      </button>

      {showSteps && (
        <ol className={styles.steps}>
          {steps.map((step, i) => (
            <li key={i} className={styles.step}>
              <span className={styles.stepNum}>{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}