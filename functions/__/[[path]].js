/**
 * Cloudflare Pages Function: serves Firebase's sign-in pages (/__/auth/*, /__/firebase/*)
 * from Bitborne's own domain by passing them through to the Firebase project.
 *
 * Why: Google sign-in finishes on the "auth domain". When that is bitborne.firebaseapp.com,
 * phone browsers treat it as a third-party site and block the storage the sign-in needs, so
 * redirect sign-in can fail. Serving it from bitborne.openarc.in keeps everything first-party.
 * This is Firebase's documented "proxy auth requests" setup:
 * https://firebase.google.com/docs/auth/web/redirect-best-practices
 *
 * Only paths under /__/ run this function; the rest of the site stays plain static files.
 */
const FIREBASE_HOST = 'bitborne.firebaseapp.com';

export async function onRequest({ request }) {
  const url = new URL(request.url);
  url.protocol = 'https:';
  url.hostname = FIREBASE_HOST;
  url.port = '';
  return fetch(new Request(url.toString(), request));
}
