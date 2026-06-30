import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'user' | 'admin'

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
  golsCasa: number | null
  golsFora: number | null
  encerrado: boolean
  createdAt: Timestamp
}

export interface Prediction {
  id: string
  userId: string
  matchId: string
  golsCasa: number
  golsFora: number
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
