import { Card } from '@/components/ui'
import styles from './RulesPage.module.css'

interface RuleItem {
  icon: string
  label: string
  points?: string
  description?: string
}

const MATCH_RULES: RuleItem[] = [
  {
    icon: '🎯',
    label: 'Placar exato',
    points: '10 pts',
    description: 'Acertou o placar completo da partida',
  },
  {
    icon: '✅',
    label: 'Vencedor correto',
    points: '5 pts',
    description: 'Acertou quem venceu (ou que empatou), mas errou o placar',
  },
  {
    icon: '❌',
    label: 'Errou o vencedor',
    points: '0 pts',
    description: 'Errou quem venceu a partida',
  },
]

const TOURNAMENT_RULES: RuleItem[] = [
  {
    icon: '🏆',
    label: 'Campeão',
    points: '30 pts',
    description: 'Acertou o campeão da Copa do Mundo',
  },
  {
    icon: '🥈',
    label: 'Vice-campeão',
    points: '20 pts',
    description: 'Acertou o vice-campeão da Copa do Mundo',
  },
  {
    icon: '👟',
    label: 'Artilheiro',
    points: '20 pts',
    description: 'Acertou o artilheiro da Copa do Mundo',
  },
]

const GENERAL_RULES: { title: string; text: string }[] = [
  {
    title: 'Palpites de jogos',
    text: 'Você pode registrar e editar seu palpite até o horário de início da partida. Após o apito inicial, o palpite fica bloqueado.',
  },
  {
    title: 'Palpite especial',
    text: 'O palpite de campeão, vice-campeão e artilheiro pode ser feito e editado até um dia antes da final da Copa. Após essa data, fica bloqueado para todos.',
  },
  {
    title: 'Cálculo de pontos',
    text: 'Os pontos são calculados automaticamente assim que uma partida é encerrada. O ranking é atualizado em tempo real.',
  },
  {
    title: 'Placar ao vivo',
    text: 'Durante os jogos, o placar parcial pode ser exibido no card. Os pontos mostrados são provisórios e marcados com (*) — os pontos definitivos são calculados ao fim da partida.',
  },
  {
    title: 'Encerramento automático',
    text: 'As partidas são encerradas automaticamente 2 horas após o horário de início, garantindo que os pontos sejam calculados mesmo sem intervenção do administrador.',
  },
  {
    title: 'Ranking',
    text: 'O ranking geral soma os pontos de todos os jogos mais o bônus do palpite especial. Em caso de empate na pontuação total, o primeiro critério de desempate é quem acertou mais placares exatos (10 pts). O segundo critério é quem acertou mais vencedores corretamente (5 pts).',
  },
]

export function RulesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Regras do Bolão</h1>
        <p className={styles.description}>
          Entenda como funciona a pontuação e as regras gerais.
        </p>
      </header>

      {/* Pontuação — Jogos */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>⚽ Pontuação por jogo</h2>
        <Card padding="none">
          {MATCH_RULES.map((rule, i) => (
            <div
              key={rule.label}
              className={styles.ruleRow}
              style={{ borderBottom: i < MATCH_RULES.length - 1 ? '1px solid var(--border)' : 'none' }}
            >
              <span className={styles.ruleIcon} aria-hidden="true">{rule.icon}</span>
              <div className={styles.ruleContent}>
                <span className={styles.ruleLabel}>{rule.label}</span>
                {rule.description && (
                  <span className={styles.ruleDescription}>{rule.description}</span>
                )}
              </div>
              <span className={styles.rulePoints}>{rule.points}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* Pontuação — Palpite Especial */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>🎯 Palpite especial</h2>
        <Card padding="none">
          {TOURNAMENT_RULES.map((rule, i) => (
            <div
              key={rule.label}
              className={styles.ruleRow}
              style={{ borderBottom: i < TOURNAMENT_RULES.length - 1 ? '1px solid var(--border)' : 'none' }}
            >
              <span className={styles.ruleIcon} aria-hidden="true">{rule.icon}</span>
              <div className={styles.ruleContent}>
                <span className={styles.ruleLabel}>{rule.label}</span>
                {rule.description && (
                  <span className={styles.ruleDescription}>{rule.description}</span>
                )}
              </div>
              <span className={styles.rulePoints}>{rule.points}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* Regras gerais */}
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

      {/* Resumo de pontos */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>📊 Pontuação máxima possível</h2>
        <Card className={styles.maxPoints}>
          <div className={styles.maxPointsRow}>
            <span>104 jogos × 10 pts (placar exato)</span>
            <strong>1.040 pts</strong>
          </div>
          <div className={styles.divider} />
          <div className={styles.maxPointsRow}>
            <span>Campeão + Vice + Artilheiro</span>
            <strong>70 pts</strong>
          </div>
          <div className={styles.divider} />
          <div className={styles.maxPointsRow + ' ' + styles.maxPointsTotal}>
            <span>Total máximo</span>
            <strong>1.110 pts</strong>
          </div>
        </Card>
      </section>
    </div>
  )
}
