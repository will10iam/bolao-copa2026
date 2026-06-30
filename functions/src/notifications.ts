import { onSchedule } from 'firebase-functions/v2/scheduler'
import { onDocumentUpdated } from 'firebase-functions/v2/firestore'
import { logger } from 'firebase-functions/v2'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'

const REGION = 'southamerica-east1'
const TZ = 'America/Sao_Paulo'

// ── Helper: envia notificação para um token ───────────────────────────────

async function sendToToken(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  try {
    await getMessaging().send({
      token,
      notification: { title, body },
      data,
      webpush: {
        notification: {
          title,
          body,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          vibrate: [200, 100, 200],
        },
        fcmOptions: { link: data?.url ?? '/' },
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    // Token inválido — remove do banco
    if (
      message.includes('registration-token-not-registered') ||
      message.includes('invalid-registration-token')
    ) {
      const db = getFirestore()
      const snap = await db.collection('users').where('fcmToken', '==', token).limit(1).get()
      if (!snap.empty) await snap.docs[0].ref.update({ fcmToken: null })
    }
  }
}

// ── Helper: envia para lista de usuários ─────────────────────────────────

async function sendToUsers(
  userIds: string[],
  title: string,
  body: string,
  data?: Record<string, string>
) {
  if (userIds.length === 0) return
  const db = getFirestore()
  const snap = await db.collection('users').where('__name__', 'in', userIds.slice(0, 30)).get()
  const promises = snap.docs
    .filter((d) => d.data().fcmToken)
    .map((d) => sendToToken(d.data().fcmToken, title, body, data))
  await Promise.allSettled(promises)
}

// ── Helper: envia para todos os usuários com token ───────────────────────

async function sendToAll(
  title: string,
  body: string,
  data?: Record<string, string>
) {
  const db = getFirestore()
  let last: FirebaseFirestore.QueryDocumentSnapshot | null = null
  const BATCH = 30

  while (true) {
    let q = db.collection('users').where('fcmToken', '!=', null).limit(BATCH)
    if (last) q = q.startAfter(last)
    const snap = await q.get()
    if (snap.empty) break

    await Promise.allSettled(
      snap.docs.map((d) => sendToToken(d.data().fcmToken, title, body, data))
    )

    if (snap.size < BATCH) break
    last = snap.docs[snap.docs.length - 1]
  }
}

// ─────────────────────────────────────────────────────────────────────────
// 1. Todo dia às 08:00 — início do dia de Copa
// ─────────────────────────────────────────────────────────────────────────
export const notifyDayStart = onSchedule(
  { schedule: '0 8 * * *', region: REGION, timeZone: TZ },
  async () => {
    const db = getFirestore()
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(now)
    endOfDay.setHours(23, 59, 59, 999)

    const snap = await db
      .collection('matches')
      .where('encerrado', '==', false)
      .where('dataHora', '>=', Timestamp.fromDate(startOfDay))
      .where('dataHora', '<=', Timestamp.fromDate(endOfDay))
      .get()

    if (snap.empty) return

    const count = snap.size
    await sendToAll(
      '⚽ Mais um dia de Copa do Mundo!',
      `Hoje tem ${count} jogo${count > 1 ? 's' : ''}. Revise seus palpites antes dos jogos começarem!`,
      { url: '/jogos' }
    )
    logger.info(`notifyDayStart: ${count} jogo(s) hoje.`)
  }
)

// ─────────────────────────────────────────────────────────────────────────
// 2. A cada 5 minutos — avisa quem não palpitou 5 min antes do jogo
// ─────────────────────────────────────────────────────────────────────────
export const notifyMissingPredictions = onSchedule(
  { schedule: 'every 5 minutes', region: REGION, timeZone: TZ },
  async () => {
    const db = getFirestore()
    const now = Date.now()
    const in5min = now + 5 * 60 * 1000
    const in10min = now + 10 * 60 * 1000

    // Jogos que começam nos próximos 5-10 min (janela de 5 min)
    const matchesSnap = await db
      .collection('matches')
      .where('encerrado', '==', false)
      .where('dataHora', '>=', Timestamp.fromMillis(in5min))
      .where('dataHora', '<=', Timestamp.fromMillis(in10min))
      .get()

    if (matchesSnap.empty) return

    for (const matchDoc of matchesSnap.docs) {
      const match = matchDoc.data()

      // Busca usuários que JÁ palpitaram nesse jogo
      const predsSnap = await db
        .collection('predictions')
        .where('matchId', '==', matchDoc.id)
        .get()

      const alreadyBet = new Set(predsSnap.docs.map((d) => d.data().userId))

      // Busca todos os usuários com token
      const usersSnap = await db.collection('users').where('fcmToken', '!=', null).get()
      const userIds = usersSnap.docs
        .map((d) => d.id)
        .filter((uid) => !alreadyBet.has(uid))

      if (userIds.length === 0) continue

      const title = '⏰ Faltam 5 minutos!'
      const body = `${match.timeCasa?.nome} x ${match.timeFora?.nome} começa em breve. Você ainda não fez seu palpite!`

      // Envia em lotes de 30 (limite do Firestore `in`)
      for (let i = 0; i < userIds.length; i += 30) {
        await sendToUsers(userIds.slice(i, i + 30), title, body, { url: '/jogos' })
      }

      logger.info(`notifyMissingPredictions: ${userIds.length} usuário(s) sem palpite para ${matchDoc.id}.`)
    }
  }
)

// ─────────────────────────────────────────────────────────────────────────
// 3. Jogo encerrado — notifica resultado + pontos
//    Dispara quando match.encerrado muda para true
// ─────────────────────────────────────────────────────────────────────────
export const notifyMatchResult = onDocumentUpdated(
  { document: 'matches/{matchId}', region: REGION },
  async (event) => {
    const before = event.data?.before.data()
    const after  = event.data?.after.data()

    // Só quando acaba de encerrar
    if (!after?.encerrado || before?.encerrado) return
    if (after.golsCasa == null || after.golsFora == null) return

    const db = getFirestore()
    const matchId = event.params.matchId
    const golsCasa = Number(after.golsCasa)
    const golsFora = Number(after.golsFora)

    const placar = `${golsCasa} x ${golsFora}`
    const partida = `${after.timeCasa?.nome} x ${after.timeFora?.nome}`

    // Busca todos os palpites do jogo
    const predsSnap = await db
      .collection('predictions')
      .where('matchId', '==', matchId)
      .get()

    const exactIds: string[]  = []
    const otherIds: string[]  = []
    const noBetIds: string[]  = []

    const betUserIds = new Set<string>()

    for (const predDoc of predsSnap.docs) {
      const pred = predDoc.data()
      betUserIds.add(pred.userId)
      if (pred.golsCasa === golsCasa && pred.golsFora === golsFora) {
        exactIds.push(pred.userId)
      } else {
        otherIds.push(pred.userId)
      }
    }

    // Usuários sem palpite
    const allUsersSnap = await db.collection('users').where('fcmToken', '!=', null).get()
    allUsersSnap.docs.forEach((d) => {
      if (!betUserIds.has(d.id)) noBetIds.push(d.id)
    })

    const promises: Promise<void>[] = []

    // 🎯 Acertou placar exato
    if (exactIds.length > 0) {
      for (let i = 0; i < exactIds.length; i += 30) {
        promises.push(sendToUsers(
          exactIds.slice(i, i + 30),
          '🎯 Placar exato! +10 pts',
          `Você acertou! ${partida} terminou ${placar}. 10 pontos para você!`,
          { url: '/ranking' }
        ))
      }
    }

    // ✅ Outros que palpitaram
    if (otherIds.length > 0) {
      for (let i = 0; i < otherIds.length; i += 30) {
        promises.push(sendToUsers(
          otherIds.slice(i, i + 30),
          `🔔 Jogo encerrado — ${placar}`,
          `${partida} terminou. Veja seus pontos no ranking!`,
          { url: '/jogos' }
        ))
      }
    }

    // 😐 Sem palpite
    if (noBetIds.length > 0) {
      for (let i = 0; i < noBetIds.length; i += 30) {
        promises.push(sendToUsers(
          noBetIds.slice(i, i + 30),
          `⚽ ${partida} encerrado — ${placar}`,
          'Você não fez palpite neste jogo. Não perca os próximos!',
          { url: '/jogos' }
        ))
      }
    }

    await Promise.allSettled(promises)
    logger.info(`notifyMatchResult: ${matchId} encerrado. Exatos: ${exactIds.length}, Outros: ${otherIds.length}, Sem palpite: ${noBetIds.length}`)
  }
)

// ─────────────────────────────────────────────────────────────────────────
// 4. Todo dia às 23:30 — resumo dos jogos do dia
// ─────────────────────────────────────────────────────────────────────────
export const notifyDayEnd = onSchedule(
  { schedule: '30 23 * * *', region: REGION, timeZone: TZ },
  async () => {
    const db = getFirestore()
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    // Jogos encerrados hoje
    const snap = await db
      .collection('matches')
      .where('encerrado', '==', true)
      .where('dataHora', '>=', Timestamp.fromDate(startOfDay))
      .get()

    if (snap.empty) return

    await sendToAll(
      '🏆 Jogos de hoje encerrados!',
      `${snap.size} jogo${snap.size > 1 ? 's' : ''} encerrado${snap.size > 1 ? 's' : ''} hoje. Confira seus pontos e o ranking atualizado!`,
      { url: '/ranking' }
    )
    logger.info(`notifyDayEnd: ${snap.size} jogo(s) encerrado(s) hoje.`)
  }
)
