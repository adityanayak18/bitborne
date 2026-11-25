/* Bitborne service worker — Web Push receiver.
 * Payload contract (sent by the server, same shape as NotificationIntent):
 *   { title, body, url, kind, dedupeKey }
 */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: 'Bitborne', body: event.data?.text() }; }

  const { title = 'Bitborne', body = '', url = '/', kind = 'general', dedupeKey } = data;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: kind,               // same kind replaces the previous one instead of stacking
      renotify: kind === 'streak_risk',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      vibrate: [80, 40, 120],
      data: { url, dedupeKey },
      actions: kind === 'streak_risk' ? [{ action: 'play', title: 'Save my streak' }] : [],
    }),
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  // Only open pages on this origin, whatever the payload says.
  const target = new URL(event.notification.data?.url ?? '/', self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin + '/';
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = all.find(c => c.url.startsWith(self.location.origin));
    if (existing) {
      await existing.focus();
      // navigate() only works on clients this worker controls; fall back to a new window.
      try { if (await existing.navigate(url)) return; } catch { /* uncontrolled client */ }
    }
    return self.clients.openWindow(url);
  })());
});

// Config passed in by the page through the script URL (see webPush.ts → swRegistration).
const params = new URL(self.location.href).searchParams;
const VAPID = params.get('vapid') || '';
const API = params.get('api') || '';

function vapidBytes(b64) {
  const raw = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

// Browser rotated the subscription: re-subscribe and tell the backend so push_tokens stays fresh.
// There's no ID token in a service worker, so the API authenticates this call by the old
// subscription's endpoint (it must match an active push_tokens row). When the browser gives
// no old subscription, the app re-saves its subscription the next time reminders are enabled.
self.addEventListener('pushsubscriptionchange', event => {
  event.waitUntil((async () => {
    const old = event.oldSubscription || null;
    const next = event.newSubscription || await self.registration.pushManager.subscribe(
      old?.options ?? { userVisibleOnly: true, applicationServerKey: vapidBytes(VAPID) },
    );
    if (!API || !old) return;
    await fetch(`${API}/push/rotate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old, next }),
    });
  })());
});

// ───────── Offline cache for the heavy, never-changing files ─────────
// Python (Pyodide, ~10 MB) and the app's own versioned code (/_next/static/, whose file names
// change whenever the content does) are kept on the device after the first download, so slow
// school Wi-Fi only pays for them once. Everything else goes to the network as usual.
const RUNTIME_CACHE = 'bb-runtime-v1';

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('bb-runtime-') && k !== RUNTIME_CACHE).map(k => caches.delete(k)),
  )));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const pyodide = url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/pyodide/');
  const versioned = url.origin === self.location.origin && url.pathname.startsWith('/_next/static/');
  if (!pyodide && !versioned) return;
  event.respondWith((async () => {
    const cache = await caches.open(RUNTIME_CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  })());
});
