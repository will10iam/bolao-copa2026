import type { Timestamp } from 'firebase-admin/firestore'

export interface TeamInfo {
  nome: string
  sigla: string
  escudo: string
}

export interface Match {
  fase: string
  dataHora: Timestamp
  timeCasa: TeamInfo
  timeFora: TeamInfo
  golsCasa: number | null
  golsFora: number | null
  encerrado: boolean
  classificado?: 'timeCasa' | 'timeFora' | null
  createdAt: Timestamp
}

export interface Prediction {
  userId: string
  matchId: string
  golsCasa: number
  golsFora: number
  classificado?: 'timeCasa' | 'timeFora' | null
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