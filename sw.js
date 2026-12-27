const V = 'recepti-v27';
const IMG = 'img-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'asr.js', 'balkan.js', 'manifest.json', 'icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V && !k.startsWith('img-')).map(k => caches.delete(k)));
    await self.clients.claim();
    (await self.clients.matchAll()).forEach(c => c.postMessage('updated'));
  })());
});
function fetchT(req, ms) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  return fetch(req, {cache:'no-cache', signal:ac.signal}).finally(() => clearTimeout(tm));
}
// aplikacija se otvara odmah iz memorije telefona (radi i na slaboj mobilnoj mreži), a nova verzija se povlači u pozadini
async function swr(e) {
  const cache = await caches.open(V), req = e.request, hit = await cache.match(req, {ignoreSearch:true});
  const net = fetchT(req, 15000).then(r => { if (r && r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
  e.waitUntil(net);
  return hit || (await net) || Response.error();
}
async function imgFirst(req) {
  const c = await caches.open(IMG), h = await c.match(req);
  if (h) return h;
  try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) { c.put(req, r.clone()); return r; } throw 0; }
  catch {
    // ako mreža blokira sliku, probaj preko besplatnog proxyja za slike
    try {
      const u = new URL(req.url);
      if (/themealdb\.com$/.test(u.hostname)) {
        const r2 = await fetch('https://images.weserv.nl/?w=400&url=' + encodeURIComponent(u.hostname + u.pathname.replace(/\/(preview|medium)$/, '')));
        if (r2 && r2.ok) { c.put(req, r2.clone()); return r2; }
      }
    } catch {}
    return Response.error();
  }
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/\/govor\//.test(u.pathname)) return; // model za govor čuva asr.js
  if (u.origin === location.origin) e.respondWith(swr(e));
  else if (/\.(jpe?g|png|webp)(\/(preview|medium))?$/i.test(u.pathname)) e.respondWith(imgFirst(e.request));
  else if (u.hostname === 'cdn.jsdelivr.net' && /(barcode-detector|zxing-wasm)@/.test(u.pathname)) e.respondWith(imgFirst(e.request)); // čitač barkoda
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(imgFirst(e.request)); // slova rade i bez interneta
});
