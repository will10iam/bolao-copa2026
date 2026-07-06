import { Card } from '@/components/ui'
import styles from './RulesPage.module.css'

interface RuleItem {
  icon: string
  label: string
  points?: string
  description?: string
}

const MATCH_RULES: RuleItem[] = [
  { icon: '🎯', label: 'Placar exato', points: '10 pts', description: 'Acertou o placar final completo da partida' },
  { icon: '✅', label: 'Vencedor correto', points: '5 pts', description: 'Acertou quem venceu, mas errou o placar' },
  { icon: '❌', label: 'Errou o vencedor', points: '0 pts', description: 'Errou quem venceu a partida' },
]

const PENALTY_RULES: RuleItem[] = [
  { icon: '🥅', label: 'Acertou nos pênaltis', points: '10 pts', description: 'Apostou empate e acertou quem venceu nos pênaltis' },
  { icon: '❌', label: 'Errou nos pênaltis', points: '0 pts', description: 'Apostou empate mas errou quem venceu nos pênaltis' },
]

const TOURNAMENT_RULES: RuleItem[] = [
  { icon: '🏆', label: 'Campeão', points: '30 pts', description: 'Acertou o campeão da Copa do Mundo' },
  { icon: '🥈', label: 'Vice-campeão', points: '20 pts', description: 'Acertou o vice-campeão da Copa do Mundo' },
  { icon: '👟', label: 'Artilheiro', points: '20 pts', description: 'Acertou o artilheiro da Copa do Mundo' },
]

const GENERAL_RULES: { title: string; text: string }[] = [
  { title: 'Palpites de jogos', text: 'Você pode registrar seu palpite até o horário de início da partida. Após salvar, o palpite NÃO pode mais ser editado.' },
  { title: 'Fase eliminatória — empates', text: 'A partir das oitavas de final, jogos empatados vão para prorrogação e pênaltis. O placar do seu palpite é comparado ao placar FINAL da partida (já incluindo a prorrogação, se houver). Se você apostar um placar empatado, estará dizendo que aquele jogo vai parar nos pênaltis — nesse caso, escolha quem você acha que vence nos pênaltis.' },
  { title: 'Palpite especial', text: 'O palpite de campeão, vice-campeão e artilheiro pode ser feito e editado até um dia antes da final da Copa. Após essa data, fica bloqueado para todos.' },
  { title: 'Cálculo de pontos', text: 'Os pontos são calculados automaticamente assim que uma partida é encerrada. O ranking é atualizado em tempo real.' },
  { title: 'Placar ao vivo', text: 'Durante os jogos, o placar parcial pode ser exibido no card. Os pontos mostrados são provisórios e marcados com (*) — os pontos definitivos são calculados ao fim da partida.' },
  { title: 'Encerramento automático', text: 'As partidas são encerradas automaticamente 2 horas após o horário de início, garantindo que os pontos sejam calculados mesmo sem intervenção do administrador.' },
  { title: 'Visualização de palpites', text: 'Os palpites dos outros participantes só ficam visíveis após você salvar o seu próprio palpite para aquele jogo.' },
  { title: 'Desempate no ranking', text: 'Em caso de empate na pontuação total, o primeiro critério de desempate é quem acertou mais placares exatos (10 pts). O segundo critério é quem acertou mais vencedores corretamente (5 pts).' },
]

export function RulesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Regras do Bolão</h1>
        <p className={styles.description}>Entenda como funciona a pontuação e as regras gerais.</p>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>⚽ Pontuação por jogo</h2>
        <Card padding="none">
          {MATCH_RULES.map((rule, i) => (
            <div key={rule.label} className={styles.ruleRow} style={{ borderBottom: i < MATCH_RULES.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span className={styles.ruleIcon} aria-hidden="true">{rule.icon}</span>
              <div className={styles.ruleContent}>
                <span className={styles.ruleLabel}>{rule.label}</span>
                {rule.description && <span className={styles.ruleDescription}>{rule.description}</span>}
              </div>
              <span className={styles.rulePoints}>{rule.points}</span>
            </div>
          ))}
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>🥅 Prorrogação e pênaltis (mata-mata)</h2>
        <Card className={styles.penaltyInfo}>
          <p>
            Nas fases eliminatórias, jogos empatados vão para a prorrogação e,
            se necessário, pênaltis. O placar do seu palpite é sempre comparado
            ao <strong>placar final</strong> da partida.
          </p>
          <p>
            Se você apostar um <strong>placar empatado</strong>, está dizendo
            que aquele jogo vai parar nos pênaltis — escolha quem você acha que
            vence nos pênaltis ao salvar seu palpite.
          </p>
        </Card>
        <Card padding="none">
          {PENALTY_RULES.map((rule, i) => (
            <div key={rule.label} className={styles.ruleRow} style={{ borderBottom: i < PENALTY_RULES.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span className={styles.ruleIcon} aria-hidden="true">{rule.icon}</span>
              <div className={styles.ruleContent}>
                <span className={styles.ruleLabel}>{rule.label}</span>
                {rule.description && <span className={styles.ruleDescription}>{rule.description}</span>}
              </div>
              <span className={styles.rulePoints}>{rule.points}</span>
            </div>
          ))}
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>🎯 Palpite especial</h2>
        <Card padding="none">
          {TOURNAMENT_RULES.map((rule, i) => (
            <div key={rule.label} className={styles.ruleRow} style={{ borderBottom: i < TOURNAMENT_RULES.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span className={styles.ruleIcon} aria-hidden="true">{rule.icon}</span>
              <div className={styles.ruleContent}>
                <span className={styles.ruleLabel}>{rule.label}</span>
                {rule.description && <span className={styles.ruleDescription}>{rule.description}</span>}
              </div>
              <span className={styles.rulePoints}>{rule.points}</span>
            </div>
          ))}
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>📋 Regras gerais</h2>
        <div className={styles.generalRules}>
          {GENERAL_RULES.map((rule) => (
            <Card key={rule.title} className={styles.generalCard}>
              <h3 className={styles.generalTitle}>{rule.title}</h3>
              <p className={styles.generalText}>{rule.text}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
