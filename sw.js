// Svaka objava podiže broj verzije: nova verzija se skine cijela, pa tek onda zamijeni staru (dijelovi se ne miješaju).
const V = 'recepti-v31';
const IMG = 'img-v1', IMG_MAX = 700, LIB = 'img-lib';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'asr.js', 'balkan.js', 'svijet.js', 'podaci.js', 'dodaci.js', 'manifest.json', 'icon-180.png', 'icon-192.png',
  'slova/nunito.woff2', 'slova/nunito-ext.woff2', 'slova/baloo.woff2', 'slova/baloo-ext.woff2', 'slova/caveat.woff2', 'slova/caveat-ext.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V && !k.startsWith('img-')).map(k => caches.delete(k)));
    await self.clients.claim();
    (await self.clients.matchAll()).forEach(c => c.postMessage('updated'));
  })());
});
// aplikacija se otvara odmah iz memorije telefona i radi bez interneta
async function shell(e) {
  const c = await caches.open(V), req = e.request, hit = await c.match(req, {ignoreSearch:true});
  if (hit) return hit;
  try { const r = await fetch(req); if (r.ok && r.status === 200) e.waitUntil(c.put(req, r.clone())); return r; }
  catch { return (req.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
}
let puts = 0;
async function keep(c, req, r) { // slike iz „Otkrij“ se čuvaju, ali ne bez granice
  try { await c.put(req, r); if (++puts % 25 === 1) { const ks = await c.keys(); await Promise.all(ks.slice(0, Math.max(0, ks.length - IMG_MAX)).map(k => c.delete(k))); } } catch {}
}
async function imgFirst(e) {
  const req = e.request, c = await caches.open(IMG), h = await c.match(req);
  if (h) return h;
  try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) { e.waitUntil(keep(c, req, r.clone())); return r; } throw 0; }
  catch {
    // ako mreža blokira sliku, probaj preko besplatnog proxyja za slike
    try {
      const u = new URL(req.url);
      if (/themealdb\.com$/.test(u.hostname)) {
        const r2 = await fetch('https://images.weserv.nl/?w=400&url=' + encodeURIComponent(u.hostname + u.pathname.replace(/\/(preview|medium)$/, '')));
        if (r2 && r2.ok) { e.waitUntil(keep(c, req, r2.clone())); return r2; }
      }
      if (u.hostname === 'images.weserv.nl' && u.searchParams.get('url')) return await fetch('https://' + u.searchParams.get('url'), {mode:'no-cors'});
    } catch {}
    return Response.error();
  }
}
async function lib(e) { // čitači (barkod, tekst, QR) ostaju na telefonu
  const c = await caches.open(LIB), h = await c.match(e.request); if (h) return h;
  const r = await fetch(e.request); if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/\/(govor|test)\//.test(u.pathname)) return; // model za govor čuva asr.js
  if (u.origin === location.origin) e.respondWith(shell(e));
  else if (u.hostname === 'images.weserv.nl' || /\.(jpe?g|png|webp)(\/(preview|medium))?$/i.test(u.pathname)) e.respondWith(imgFirst(e));
  else if (u.hostname === 'cdn.jsdelivr.net' && /(barcode-detector@|zxing-wasm@|tesseract\.js)/.test(u.pathname)) e.respondWith(lib(e)); // čitač barkoda i teksta
  else if (u.hostname === 'cdnjs.cloudflare.com') e.respondWith(lib(e)); // QR kod
});
