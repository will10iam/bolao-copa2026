import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { TeamInfo } from '@/types'

export interface MatchFormData {
  fase: string
  dataHora: string        // "YYYY-MM-DDTHH:mm" (input datetime-local)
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
}

function buildTeam(nome: string, sigla: string, escudo: string): TeamInfo {
  return { nome, sigla: sigla.toUpperCase(), escudo }
}

/** Cria uma nova partida em `matches/`. */
export async function createMatch(data: MatchFormData) {
  await addDoc(collection(db, 'matches'), {
    fase: data.fase,
    dataHora: Timestamp.fromDate(new Date(data.dataHora)),
    timeCasa: buildTeam(data.timeCasaNome, data.timeCasaSigla, data.timeCasaEscudo),
    timeFora: buildTeam(data.timeForaNome, data.timeForaSigla, data.timeForaEscudo),
    golsCasa: null,
    golsFora: null,
    encerrado: false,
    createdAt: serverTimestamp(),
  })
}

/** Atualiza dados básicos de uma partida (fase, horário, times). */
export async function updateMatch(matchId: string, data: MatchFormData) {
  await updateDoc(doc(db, 'matches', matchId), {
    fase: data.fase,
    dataHora: Timestamp.fromDate(new Date(data.dataHora)),
    timeCasa: buildTeam(data.timeCasaNome, data.timeCasaSigla, data.timeCasaEscudo),
    timeFora: buildTeam(data.timeForaNome, data.timeForaSigla, data.timeForaEscudo),
  })
}

/**
 * Insere o resultado e encerra a partida.
 * A Cloud Function `processMatchResult` detecta a mudança e
 * recalcula os pontos automaticamente.
 */
export async function setMatchResult(matchId: string, result: MatchResultData) {
  await updateDoc(doc(db, 'matches', matchId), {
    golsCasa: result.golsCasa,
    golsFora: result.golsFora,
    encerrado: true,
  })
}

/**
 * Reabre uma partida, zerando o placar.
 * ⚠️ Os pontos dos palpites NÃO são revertidos automaticamente —
 * use "Recalcular Pontos" após corrigir e reencerrar o jogo.
 */
export async function reopenMatch(matchId: string) {
  await updateDoc(doc(db, 'matches', matchId), {
    golsCasa: null,
    golsFora: null,
    encerrado: false,
  })
}

/**
 * Atualiza o placar parcial durante o jogo (sem encerrar).
 * O frontend recalcula os pontos provisórios em tempo real via onSnapshot.
 */
export async function updateLiveScore(matchId: string, golsCasa: number, golsFora: number) {
  await updateDoc(doc(db, 'matches', matchId), {
    golsCasa,
    golsFora,
  })
}