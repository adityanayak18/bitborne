import { Capacitor } from '@capacitor/core';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { NotificationIntent } from '../game/engine';
import type { PushProvider, PushRegistration } from './index';

/**
 * Native push through FCM on both platforms. On iOS, FCM relays through APNs
 * (upload your APNs auth key in the Firebase console), so the server only ever
 * calls one API. If you later want raw APNs, return provider: 'apns' with the
 * APNs token from @capacitor/push-notifications instead — nothing else changes.
 */
export class NativePushProvider implements PushProvider {
  readonly name = 'fcm' as const;

  async isSupported() { return Capacitor.isNativePlatform(); }

  async permission(): Promise<NotificationPermission> {
    const { receive } = await FirebaseMessaging.checkPermissions();
    return receive === 'granted' ? 'granted' : receive === 'denied' ? 'denied' : 'default';
  }

  async register(): Promise<PushRegistration | null> {
    const { receive } = await FirebaseMessaging.requestPermissions();
    if (receive !== 'granted') return null;
    const { token } = await FirebaseMessaging.getToken();
    // Tap handling lives in initNotificationTaps() (index.ts), registered once at startup.
    return { platform: Capacitor.getPlatform() as 'ios' | 'android', provider: 'fcm', token };
  }

  async unregister() { await FirebaseMessaging.deleteToken(); }

  async showLocal(n: NotificationIntent) {
    await LocalNotifications.schedule({
      notifications: [{ id: hash(n.dedupeKey), title: n.title, body: n.body, extra: { url: n.url } }],
    });
  }
}

/** Stable 31-bit int ID from a string (LocalNotifications needs numeric IDs). */
export function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
