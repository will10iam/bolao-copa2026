import { useState } from 'react'
import { Modal, Button } from '@/components/ui'
import styles from './NewRulesNotice.module.css'

const STORAGE_KEY = 'bolao_new_rules_dismissed_v1'

export function NewRulesNotice() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === '1' } catch { return false }
  })

  function dismiss() {
    try { localStorage.setItem(STORAGE_KEY, '1') } catch { /* noop */ }
    setDismissed(true)
  }

  if (dismissed) return null

  return (
    <Modal isOpen={true} onClose={() => {}}>
      <div className={styles.wrapper}>
        <span className={styles.emoji} aria-hidden="true">⚽</span>
        <h2 className={styles.title}>Atenção: novas regras para mata-mata!</h2>

        <p className={styles.intro}>
          Agora que a Copa entrou na fase eliminatória, empates podem ir para a
          prorrogação e pênaltis. Veja como funciona a pontuação:
        </p>

        <div className={styles.rules}>
          <div className={styles.rule}>
            <span className={styles.rulePoints}>10 pts</span>
            <span className={styles.ruleText}>
              Acertou o <strong>placar final exato</strong> (já incluindo
              prorrogação, se houver)
            </span>
          </div>
          <div className={styles.rule}>
            <span className={styles.rulePoints}>5 pts</span>
            <span className={styles.ruleText}>
              Errou o placar mas <strong>acertou o vencedor</strong>
            </span>
          </div>
          <div className={styles.rule}>
            <span className={styles.rulePoints}>10 pts</span>
            <span className={styles.ruleText}>
              Palpitou <strong>empate</strong> (= vai para os pênaltis) e
              acertou quem <strong>vence nos pênaltis</strong>
            </span>
          </div>
        </div>

        <p className={styles.note}>
          💡 Ao palpitar um placar empatado, você estará dizendo que aquele jogo
          vai parar nos pênaltis — escolha quem você acha que vence.
        </p>

        <Button fullWidth onClick={dismiss}>Entendi!</Button>
      </div>
    </Modal>
  )
}
