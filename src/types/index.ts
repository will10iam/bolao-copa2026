import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'user' | 'admin'
export type Classificado = 'timeCasa' | 'timeFora'

export interface AppUser {
  uid: string
  nome: string
  email: string
  role: UserRole
  pontuacaoTotal: number
  aceitaPix?: boolean | null
  photoURL?: string | null
  exactScores?: number
  correctWinners?: number
  drawAdvances?: number
  createdAt: Timestamp
}

export interface TeamInfo {
  nome: string
  sigla: string
  escudo: string
}

export interface Match {
  id: string
  fase: string
  dataHora: Timestamp
  timeCasa: TeamInfo
  timeFora: TeamInfo
  /** Placar FINAL (incluindo prorrogação, se houve) */
  golsCasa: number | null
  golsFora: number | null
  encerrado: boolean
  /** Preenchido quando o placar final empata — quem venceu nos pênaltis */
  classificado?: Classificado | null
  createdAt: Timestamp
}

export interface Prediction {
  id: string
  userId: string
  matchId: string
  golsCasa: number
  golsFora: number
  /** Preenchido quando o usuário aposta empate — quem vence nos pênaltis */
  classificado?: Classificado | null
  pontos: number
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface TournamentPrediction {
  userId: string
  campeao: string
  viceCampeao: string
  artilheiro: string
  createdAt: Timestamp
}

export interface TournamentResult {
  campeao: string
  viceCampeao: string
  artilheiro: string
  encerrado: boolean
}

export type MatchStatus = 'aberto' | 'encerrado' | 'palpite_salvo'
