// NAPFA service worker (version ad627418).
// Page files load from the network first, so updates show at once;
// the saved copy is used only when the phone is offline.
// Names and scores go straight to Google and are never cached here.
const CACHE = 'napfa-ad627418';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only clear old NAPFA copies: other apps share the same github.io address.
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('napfa-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then(c => c.match(req).then(r => r || c.match('index.html')))));
});
