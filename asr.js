/* Prepoznavanje govora na samom telefonu (radi u pozadinskoj niti). Snimak nikad ne napušta uređaj.
   Model: NVIDIA stt_hr_fastconformer_hybrid_large_pc (CC-BY-4.0), ONNX: OpenVoiceOS-Model-Exports, prilagođeno (vidi govor/README.md). */
const DIR = 'govor/', CACHE = 'img-asr-2'; // „img-“: ostaje i kad se aplikacija ažurira
const SIZE = 131255950, PART = 8 * 1024 * 1024, PARTS = Math.ceil(SIZE / PART);
const N = 512, HOP = 160, WIN = 400, MEL = 80;
let sess = null, vocab = null, busy = null;

const hann = Float64Array.from({length:WIN}, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1)));
const melF = f => f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27), hzF = m => m < 15 ? m * 200 / 3 : 1000 * Math.exp((Math.log(6.4) / 27) * (m - 15));
const bank = (() => { // slaney mel filteri
  const top = melF(8000), p = Array.from({length:MEL + 2}, (_, i) => hzF(top * i / (MEL + 1))), out = [];
  for (let m = 0; m < MEL; m++) { const w = [], e = 2 / (p[m + 2] - p[m]); for (let k = 0; k <= N / 2; k++) { const f = k * 16000 / N, v = Math.min((f - p[m]) / (p[m + 1] - p[m]), (p[m + 2] - f) / (p[m + 2] - p[m + 1])); if (v > 0) w.push([k, v * e]); } out.push(w); }
  return out;
})();
const cosT = Float64Array.from({length:N / 2}, (_, i) => Math.cos(2 * Math.PI * i / N)), sinT = Float64Array.from({length:N / 2}, (_, i) => Math.sin(2 * Math.PI * i / N));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, s = N / len; for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) { const c = cosT[k * s], d = -sinT[k * s], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
function features(pcm) {
  const x = new Float64Array(pcm.length + N), T = Math.floor(pcm.length / HOP) + 1, out = new Float32Array(MEL * T), re = new Float64Array(N), im = new Float64Array(N), off = (N - WIN) / 2;
  for (let i = 0; i < pcm.length; i++) x[i + N / 2] = pcm[i] - (i ? .97 * pcm[i - 1] : 0);
  for (let t = 0; t < T; t++) {
    re.fill(0); im.fill(0); for (let i = 0; i < WIN; i++) re[i + off] = x[t * HOP + i + off] * hann[i]; fft(re, im);
    for (let m = 0; m < MEL; m++) { let s = 0; for (const [k, w] of bank[m]) s += w * (re[k] * re[k] + im[k] * im[k]); out[m * T + t] = Math.log(s + 5.960464477539063e-8); }
  }
  for (let m = 0; m < MEL; m++) { let a = 0, v = 0; for (let t = 0; t < T; t++) a += out[m * T + t]; a /= T; for (let t = 0; t < T; t++) v += (out[m * T + t] - a) ** 2; const sd = Math.sqrt(v / Math.max(1, T - 1)) + 1e-5; for (let t = 0; t < T; t++) out[m * T + t] = (out[m * T + t] - a) / sd; }
  return [out, T];
}
let stage = '', cache = null; const mem = new Map(); // mem: ako telefon ne da keš, bar radi do zatvaranja
const wait = ms => new Promise(r => setTimeout(r, ms));
async function have(name) { if (mem.has(name)) return true; try { return !!(cache && await cache.match(DIR + name)); } catch { return false; } }
async function read(name) { if (mem.has(name)) return mem.get(name); const r = await cache.match(DIR + name); if (!r) throw new Error(name); return new Uint8Array(await r.arrayBuffer()); }
async function pull(name, size, tick) { // jedan dio, do 4 pokušaja; stane li mreža 25 s, krene ponovo
  for (let k = 0; ; k++) {
    const ac = new AbortController(); let tm = setTimeout(() => ac.abort(), 25000);
    try {
      const r = await fetch(DIR + name, {signal:ac.signal, cache:'no-store'}); if (!r.ok) throw new Error('HTTP ' + r.status); let u;
      if (r.body && r.body.getReader) { const rd = r.body.getReader(), l = []; let n = 0; for (;;) { const {done, value} = await rd.read(); if (done) break; clearTimeout(tm); tm = setTimeout(() => ac.abort(), 25000); l.push(value); n += value.length; tick && tick(n); } u = new Uint8Array(n); n = 0; for (const x of l) { u.set(x, n); n += x.length; } }
      else u = new Uint8Array(await r.arrayBuffer());
      clearTimeout(tm); if (size && u.length !== size) throw new Error('veličina ' + u.length);
      try { if (!cache) throw 0; await cache.put(DIR + name, new Response(u)); } catch { mem.set(name, u); } return;
    } catch (e) { clearTimeout(tm); if (k >= 3) throw e; await wait(800 * (k + 1)); }
  }
}
const partSize = i => Math.min(PART, SIZE - i * PART), partName = i => 'm' + String(i).padStart(2, '0') + '.bin';
async function load() {
  if (sess) return;
  stage = 'uređaj'; if (typeof WebAssembly !== 'object' || !WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))) throw new Error('treba noviji iOS (16.4+)');
  stage = 'keš'; try { cache = await caches.open(CACHE); caches.delete('img-asr-1').catch(() => {}); } catch { cache = null; }
  stage = 'preuzimanje'; let base = 0; const say = n => postMessage({type:'progress', n, size:SIZE});
  for (const f of ['vocab.json', 'ort.wasm.min.js', 'ort-wasm-simd.wasm']) if (!await have(f)) await pull(f);
  let fresh = false; for (let i = 0; i < PARTS; i++) { if (!await have(partName(i))) { fresh = true; let last = 0; await pull(partName(i), partSize(i), n => { if (n - last > 4e5) { last = n; say(base + n); } }); } base += partSize(i); if (fresh) say(base); }
  stage = 'motor'; postMessage({type:'init'}); const url = (u, t) => URL.createObjectURL(new Blob([u], {type:t}));
  vocab = JSON.parse(new TextDecoder().decode(await read('vocab.json'))); if (typeof ort === 'undefined') importScripts(url(await read('ort.wasm.min.js'), 'text/javascript'));
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = {'ort-wasm-simd.wasm':url(await read('ort-wasm-simd.wasm'), 'application/wasm')};
  stage = 'model'; let m = new Uint8Array(SIZE); for (let i = 0; i < PARTS; i++) { const u = await read(partName(i)); if (u.length !== partSize(i)) { if (cache) await cache.delete(DIR + partName(i)); throw new Error('oštećen dio ' + i); } m.set(u, i * PART); }
  sess = await ort.InferenceSession.create(m, {executionProviders:['wasm'], graphOptimizationLevel:'all', enableMemPattern:false, enableCpuMemArena:false}); m = null; stage = 'prepoznavanje';
}
/* Slušanje s rječnikom: aplikacija pošalje riječi koje očekuje (naredbe, tvoje namirnice, engleska hrana) i kako zvuče.
   Traži se put kroz snimku na kojem poznate riječi dobiju bod po slovu, a sve ostalo ostaje kako je model čuo. */
let lex = [], pieces = null; const OFF = 3;
function net(full) { // put kroz slova: svaki komad koji model poznaje smije pokriti dio riječi
  if (!pieces) { pieces = new Map(); vocab.forEach((v, id) => { const u = v[0] === '▁', t = (u ? v.slice(1) : v).toLowerCase(); if (!/^[a-zčćžšđ]+$/.test(t)) return; if (!pieces.has(t)) pieces.set(t, []); pieces.get(t).push([id, u]); }); }
  const say = full.replace(/ /g, ''), n = say.length, starts = new Set([0]), arcs = []; full.split(' ').reduce((k, x) => { starts.add(k + x.length); return k + x.length; }, 0);
  for (let p = 0; p < n; p++) for (let q = p + 1; q <= Math.min(n, p + 7); q++) for (const [id, u] of pieces.get(say.slice(p, q)) || []) if (!u || starts.has(p)) arcs.push([id, p, q, p === 0 && !u ? -2 : 0]);
  const mp = [0]; for (let k = 1; k <= n; k++) mp[k] = Math.min(99, ...arcs.filter(x => x[2] === k).map(x => mp[x[1]] + 1)); // cijela riječ u jednom komadu modelu je „jeftina“, pa ne smije dobiti pun bod
  return {n, mp:mp[n], arcs, end:Array.from({length:n + 1}, (_, k) => arcs.map((x, i) => x[2] === k ? i : -1).filter(i => i >= 0))};
}
const setLex = list => { lex = list.flatMap(({w, s, b, c}) => s.map(x => { const g = net(x); return {w, c, ...g, bonus:b * Math.min(g.n, 3 * g.mp) - OFF}; })); }; // [{w, s:[izgovor], b, c:naredba}]
const fresh = x => ({A:new Float64Array(x.arcs.length).fill(NEG), As:new Int32Array(x.arcs.length), B:new Float64Array(x.n + 1).fill(NEG), Bs:new Int32Array(x.n + 1)});
function step(x, st, lp, o, g0, t, bl) { // jedan korak (80 ms) kroz jednu riječ; vraća najbolji završetak
  const {A, As, B, Bs} = st, m = x.arcs.length, NA = new Float64Array(m), NS = new Int32Array(m);
  for (let j = 0; j < m; j++) {
    const [id, p, , pen] = x.arcs[j]; let v = A[j], s = As[j];
    if (p === 0) { if (g0 + pen > v) { v = g0 + pen; s = t; } } else { if (B[p] > v) { v = B[p]; s = Bs[p]; } for (const k of x.end[p]) if (A[k] > v && x.arcs[k][0] !== id) { v = A[k]; s = As[k]; } }
    NA[j] = v + lp[o + id]; NS[j] = s;
  }
  for (let p = 1; p <= x.n; p++) { let v = B[p], s = Bs[p]; for (const k of x.end[p]) if (A[k] > v) { v = A[k]; s = As[k]; } B[p] = v + bl; Bs[p] = s; }
  st.A = NA; st.As = NS; let v = NEG, s = 0; for (const k of x.end[x.n]) if (NA[k] > v) { v = NA[k]; s = NS[k]; } return [v, s];
}
const CAP = -25, NEG = -1e9;
function decode(d, L, V, blank) {
  const best = new Int32Array(L), lp = new Float32Array(L * V);
  for (let t = 0; t < L; t++) { let b = 0; for (let k = 1; k < V; k++) if (d[t * V + k] > d[t * V + b]) b = k; best[t] = b; for (let k = 0; k < V; k++) lp[t * V + k] = Math.max(CAP, d[t * V + k] - d[t * V + b]); }
  const free = (a, b) => { let prev = -1, s = ''; for (let t = a; t < b; t++) { const k = best[t]; if (k !== prev && k !== blank) s += vocab[k] || ''; prev = k; } return s.replace(/▁/g, ' '); };
  const raw = free(0, L).trim(); if (!lex.length) return {text:raw, raw};
  const cont = best.map((k, t) => k !== blank && k !== best[t - 1] && /^[a-zčćžšđ]/i.test(vocab[k]) ? 1 : 0);
  const G = new Float64Array(L + 1), from = new Array(L + 1).fill(null), st = lex.map(fresh);
  for (let t = 0; t < L; t++) {
    const o = t * V, bl = lp[o + blank]; let g = G[t] - (from[t] && cont[t] ? 4 : 0), f = null;
    for (let i = 0; i < lex.length; i++) { const [v, s] = step(lex[i], st[i], lp, o, G[t], t, bl); if (v + lex[i].bonus > g) { g = v + lex[i].bonus; f = {i, s}; } }
    G[t + 1] = g; from[t + 1] = f;
  }
  const out = []; let t = L, e = L, cut = 0; while (t > 0) { const f = from[t]; if (!f) { t--; continue; } if (lex[f.i].c) cut = t; out.unshift(free(t, e)); out.unshift(' ' + lex[f.i].w + ' '); t = e = f.s; } out.unshift(free(0, e));
  const text = out.map((x, i) => i % 2 ? x : out.length > 1 && x.trim().split(/\s+/).every(y => y.length < 3 && !/^(i|u|s|sa|na|od|za|iz|ne|mi|li|da|je|\d+|,)$/i.test(y)) ? (x.includes(',') ? ' , ' : ' ') : x).join('').replace(/\s+/g, ' ').trim(); // slog-dva između poznatih riječi je šum
  return {text, raw, tail:cut ? free(cut, L).trim() : '', rank:rank(lp, L, V, blank, cut)};
}
let items = []; // tvoji artikli: koji najviše liči na snimljeno, i kad ništa nije sigurno prepoznato
function rank(lp, L, V, blank, t0) {
  const best = new Map(); for (const {k, say, off} of items) { const x = net(say), st = fresh(x); let m = NEG; for (let t = t0; t < L; t++) { const v = step(x, st, lp, t * V, 0, t, lp[t * V + blank])[0]; if (v > m) m = v; } const c = m / x.n - off; if (!best.has(k) || best.get(k) < c) best.set(k, c); }
  return [...best].filter(x => x[1] > -50).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, c]) => [k, Math.round(c * 100) / 100]);
}
async function run(pcm) {
  const [f, T] = features(pcm), t0 = performance.now();
  const r = await sess.run({[sess.inputNames[0]]:new ort.Tensor('float32', f, [1, MEL, T]), [sess.inputNames[1]]:new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1])});
  const o = r[sess.outputNames[0]], [, L, V] = o.dims, t1 = performance.now(), x = decode(o.data, L, V, vocab.indexOf('<blk>'));
  return {...x, ms:Math.round(t1 - t0), dms:Math.round(performance.now() - t1)};
}
onmessage = async e => {
  const {id, type, pcm, words} = e.data; if (e.data.items) items = e.data.items;
  try { busy = (busy || Promise.resolve()).catch(() => {}).then(load); await busy; if (type === 'load') postMessage({type:'ready', id}); else { if (words) setLex(words); postMessage({type:'text', id, ...(await run(pcm))}); } }
  catch (err) { postMessage({type:'error', id, msg:stage + ': ' + String(err && err.message || err).slice(0, 160)}); }
};
