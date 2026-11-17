import { Capacitor } from '@capacitor/core';

const DAILY_ALARM_ID = 7001;

/**
 * The "alarm clock": a repeating local notification at the user's study time.
 * Fires offline and with the app killed. Native only; on the web, the server-side
 * cron + Web Push covers this instead.
 */
export async function scheduleDailyAlarm(minuteOfDay: number, title = "It's quest time ⚔️", body = "Today's lesson is ready.") {
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  if ((await LocalNotifications.requestPermissions()).display !== 'granted') return;

  await LocalNotifications.cancel({ notifications: [{ id: DAILY_ALARM_ID }] });
  await LocalNotifications.schedule({
    notifications: [{
      id: DAILY_ALARM_ID, title, body,
      schedule: { on: { hour: Math.floor(minuteOfDay / 60), minute: minuteOfDay % 60 }, repeats: true, allowWhileIdle: true },
      extra: { url: '/play/today' },
    }],
  });
}

export async function cancelDailyAlarm() {
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  await LocalNotifications.cancel({ notifications: [{ id: DAILY_ALARM_ID }] });
}
