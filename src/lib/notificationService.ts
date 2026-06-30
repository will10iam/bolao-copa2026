// Notificações via FCM removidas — app mantido como PWA.
// Se quiser reativar no futuro, restaure a implementação anterior.
export async function requestNotificationPermission(_userId: string): Promise<boolean> {
  return false
}

export async function clearNotificationToken(_userId: string): Promise<void> {
  // noop
}
