/**
 * Push abstraction. The app only talks to `PushProvider`; the concrete transport
 * is picked per platform, so moving from Web Push to FCM/APNs is a one-line change here.
 *
 *  • Web (browser / installed PWA)   → WebPushProvider  (VAPID + service worker)
 *  • iOS / Android (Capacitor)       → NativePushProvider (FCM token; APNs is configured inside Firebase)
 *  • Local alarms (offline, app killed) → scheduleDailyAlarm() via @capacitor/local-notifications
 */
import { Capacitor } from '@capacitor/core';
import type { NotificationIntent } from '../game/engine';
import { scheduleDailyAlarm } from './localAlarms';

export type Platform = 'web' | 'ios' | 'android';
export type ProviderName = 'webpush' | 'fcm' | 'apns';

export interface PushRegistration {
  platform: Platform;
  provider: ProviderName;
  /** FCM token, APNs token, or JSON-encoded PushSubscription. Stored in push_tokens.token. */
  token: string;
}

export interface PushProvider {
  readonly name: ProviderName;
  isSupported(): Promise<boolean>;
  permission(): Promise<NotificationPermission>;
  /** Asks for permission (must be called from a user gesture on iOS) and returns a token. */
  register(): Promise<PushRegistration | null>;
  unregister(): Promise<void>;
  /** Shows a notification immediately from the client (foreground nudges). */
  showLocal(n: NotificationIntent): Promise<void>;
}

export const API = process.env.NEXT_PUBLIC_API_URL ?? '';

async function api(path: string, idToken: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}`, ...init.headers },
  });
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${path} failed: ${res.status}`);
  return res;
}

/**
 * Saves the token to the backend → push_tokens table.
 * The server must upsert on (provider, token) and move the row to this user, because a
 * device's token survives sign-out / sign-in as someone else.
 */
export async function saveRegistration(reg: PushRegistration, idToken: string) {
  await api('/push/tokens', idToken, { method: 'POST', body: JSON.stringify(reg) });
}

/**
 * Dedupe-key sync with notification_log, so client and server never send the same thing.
 *  • GET  /notifications/sent?since=YYYY-MM-DD → { keys: string[] }  (what the server already pushed)
 *  • POST /notifications/sent { keys }                                (what the client already showed)
 */
export async function fetchSentKeys(idToken: string, since: string): Promise<string[]> {
  const res = await api(`/notifications/sent?since=${encodeURIComponent(since)}`, idToken);
  return ((await res.json()) as { keys?: string[] }).keys ?? [];
}
export async function reportSentKeys(idToken: string, keys: string[]) {
  if (keys.length) await api('/notifications/sent', idToken, { method: 'POST', body: JSON.stringify({ keys }) });
}

let pending: Promise<PushProvider> | null = null;
export function getPushProvider(): Promise<PushProvider> {
  // Cache the promise, not the instance, so concurrent first calls share one provider.
  pending ??= (async () => Capacitor.isNativePlatform()
    ? new (await import('./nativePush')).NativePushProvider()
    : new (await import('./webPush')).WebPushProvider())();
  return pending;
}

/** Only follow in-app paths from a notification payload — never an arbitrary URL. */
function safePath(url: unknown): string | null {
  return typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') ? url : null;
}

let tapsReady = false;
/**
 * Deep-links notification taps on native: FCM pushes and local notifications (daily alarm,
 * showLocal). Call once at startup, not inside register(): after a cold start from a tap the
 * app hasn't registered yet, and both plugins hold the tap event until a listener is added.
 * On the web, the service worker's notificationclick handles taps instead.
 */
export async function initNotificationTaps(navigate: (path: string) => void = p => window.location.assign(p)) {
  if (tapsReady || !Capacitor.isNativePlatform()) return;
  tapsReady = true;
  const [{ FirebaseMessaging }, { LocalNotifications }] = await Promise.all([
    import('@capacitor-firebase/messaging'),
    import('@capacitor/local-notifications'),
  ]);
  await FirebaseMessaging.addListener('notificationActionPerformed', e => {
    const path = safePath((e.notification.data as { url?: unknown } | undefined)?.url);
    if (path) navigate(path);
  });
  await LocalNotifications.addListener('localNotificationActionPerformed', e => {
    const path = safePath((e.notification.extra as { url?: unknown } | undefined)?.url);
    if (path) navigate(path);
  });
}

export type ReminderResult =
  | { ok: true; synced: boolean; message: string }
  | { ok: false; message: string };

/**
 * The "Enable reminders" flow: ask permission, get a push token, send it to the API
 * (when signed in), and on native schedule the offline daily alarm. Call from a user gesture.
 */
export async function enableReminders(reminderMinute: number, getIdToken: () => Promise<string | null>): Promise<ReminderResult> {
  try {
    const provider = await getPushProvider();
    if (!(await provider.isSupported())) {
      return { ok: false, message: 'This browser can’t show reminders. On iPhone, add Bitborne to your Home Screen first.' };
    }
    const reg = await provider.register();
    if (!reg) return { ok: false, message: 'Notifications are blocked. Turn them on in your settings to get reminders.' };

    await scheduleDailyAlarm(reminderMinute);

    const token = API ? await getIdToken() : null;
    if (token) await saveRegistration(reg, token);
    return { ok: true, synced: !!token, message: token ? 'Reminders are on.' : 'Reminders are on for this device. Sign in to sync them.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Couldn’t turn on reminders.' };
  }
}

export { scheduleDailyAlarm, cancelDailyAlarm } from './localAlarms';
