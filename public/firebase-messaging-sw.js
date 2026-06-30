/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: "AIzaSyDKWdADf_MrAglLZLJS50pwT3g4mzADCV8",
  authDomain: "bolao-copa-c9a49.firebaseapp.com",
  projectId: "bolao-copa-c9a49",
  storageBucket: "bolao-copa-c9a49.firebasestorage.app",
  messagingSenderId: "847688956549",
  appId: "1:847688956549:web:1543319c55f9b86b3c87ec"
} || {})
const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {}
  const link = payload.data?.url || '/'
  self.registration.showNotification(title || 'Bolão Copa 2026', {
    body: body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { link },
    vibrate: [200, 100, 200],
  })
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const link = event.notification.data?.link || '/'
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(link)
          return client.focus()
        }
      }
      if (clients.openWindow) return clients.openWindow(link)
    })
  )
})
