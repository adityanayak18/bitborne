import type { NotificationIntent } from '../game/engine';
import type { PushProvider, PushRegistration } from './index';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

function urlBase64ToUint8Array(b64: string) {
  const padding = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

/**
 * The service worker gets the VAPID key and API URL through its script URL, because it
 * can't read env vars and needs both to re-subscribe on `pushsubscriptionchange`.
 * register() is idempotent for the same URL, and updates the worker when the URL changes.
 */
export function swRegistration() {
  const q = new URLSearchParams({ vapid: VAPID_PUBLIC_KEY, api: process.env.NEXT_PUBLIC_API_URL ?? '' });
  return navigator.serviceWorker.register(`/sw.js?${q}`, { scope: '/' });
}

/**
 * Standard Web Push (VAPID). Works in Chrome/Edge/Firefox desktop + Android,
 * and in Safari for iOS 16.4+ ONLY when the site is installed to the home screen.
 *
 * To migrate to FCM for web later: replace `pushManager.subscribe` with
 * `getToken(messaging, { vapidKey, serviceWorkerRegistration })` and set provider: 'fcm'.
 */
export class WebPushProvider implements PushProvider {
  readonly name = 'webpush' as const;

  async isSupported() {
    return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  async permission() {
    return (await this.isSupported()) ? Notification.permission : 'denied';
  }

  async register(): Promise<PushRegistration | null> {
    if (!(await this.isSupported())) return null;
    if (!VAPID_PUBLIC_KEY) throw new Error('Web push isn’t configured: set NEXT_PUBLIC_VAPID_PUBLIC_KEY.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return null;

    const reg = await swRegistration();
    const sub = (await reg.pushManager.getSubscription())
      ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }));
    return { platform: 'web', provider: 'webpush', token: JSON.stringify(sub) };
  }

  async unregister() {
    const reg = await navigator.serviceWorker.getRegistration('/');
    await (await reg?.pushManager.getSubscription())?.unsubscribe();
  }

  async showLocal(n: NotificationIntent) {
    if (Notification.permission !== 'granted') return;
    const reg = await swRegistration();
    await reg.showNotification(n.title, {
      body: n.body, tag: n.kind, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
      data: { url: n.url, dedupeKey: n.dedupeKey },
    });
  }
}
