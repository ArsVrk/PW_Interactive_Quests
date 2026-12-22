// Офлайн-кеш: бібліотеки, шрифти, тайли й іконки — з кешу; сторінка й дані (data.json, trees.json) — спершу з мережі, без мережі — з кешу.
const V = 'pwq-v2';      // піднято: тайли мап змінювались, старі копії в браузерах треба замінити
const CORE = ['./', 'index.html', 'leaflet.js', 'leaflet.css', 'qrcode.js', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/cave.png', 'icons/portal.png', 'icons/portal-stone.png', 'icons/portal-swirl.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const FRESH = /(^|\/)(index\.html|data\.json|trees\.json|signatures\.json)$|\/$/;
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const url = new URL(r.url);
  if (FRESH.test(url.pathname)) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ca => ca.put(r, c)); } return res; }).catch(() => caches.match(r, {ignoreSearch: true}).then(h => h || (r.mode === 'navigate' ? caches.match('index.html') : null) || Response.error())));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ca => ca.put(r, c)); } return res; })));
});
