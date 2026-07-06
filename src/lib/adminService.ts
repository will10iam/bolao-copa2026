import {
  addDoc, collection, doc, serverTimestamp, updateDoc, Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { TeamInfo, Classificado } from '@/types'

export interface MatchFormData {
  fase: string
  dataHora: string
  timeCasaNome: string
  timeCasaSigla: string
  timeCasaEscudo: string
  timeForaNome: string
  timeForaSigla: string
  timeForaEscudo: string
}

export interface MatchResultData {
  golsCasa: number
  golsFora: number
  classificado?: Classificado | null
}

function buildTeam(nome: string, sigla: string, escudo: string): TeamInfo {
  return { nome, sigla: sigla.toUpperCase(), escudo }
}

export async function createMatch(data: MatchFormData) {
  await addDoc(collection(db, 'matches'), {
    fase: data.fase,
    dataHora: Timestamp.fromDate(new Date(data.dataHora)),
    timeCasa: buildTeam(data.timeCasaNome, data.timeCasaSigla, data.timeCasaEscudo),
    timeFora: buildTeam(data.timeForaNome, data.timeForaSigla, data.timeForaEscudo),
    golsCasa: null,
    golsFora: null,
    encerrado: false,
    classificado: null,
    createdAt: serverTimestamp(),
  })
}

export async function updateMatch(matchId: string, data: MatchFormData) {
  await updateDoc(doc(db, 'matches', matchId), {
    fase: data.fase,
    dataHora: Timestamp.fromDate(new Date(data.dataHora)),
    timeCasa: buildTeam(data.timeCasaNome, data.timeCasaSigla, data.timeCasaEscudo),
    timeFora: buildTeam(data.timeForaNome, data.timeForaSigla, data.timeForaEscudo),
  })
}

export async function setMatchResult(matchId: string, result: MatchResultData) {
  await updateDoc(doc(db, 'matches', matchId), {
    golsCasa: result.golsCasa,
    golsFora: result.golsFora,
    classificado: result.classificado ?? null,
    encerrado: true,
  })
}

export async function updateLiveScore(matchId: string, golsCasa: number, golsFora: number) {
  await updateDoc(doc(db, 'matches', matchId), { golsCasa, golsFora })
}

export async function reopenMatch(matchId: string) {
  await updateDoc(doc(db, 'matches', matchId), {
    golsCasa: null,
    golsFora: null,
    classificado: null,
    encerrado: false,
  })
}
