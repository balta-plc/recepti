/* Prepoznavanje govora na samom telefonu (radi u pozadinskoj niti). Snimak nikad ne napušta uređaj.
   Model: NVIDIA stt_hr_fastconformer_hybrid_large_pc (CC-BY-4.0), ONNX: OpenVoiceOS-Model-Exports. */
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
const HUB = 'https://huggingface.co/OpenVoiceOS-Model-Exports/stt_hr_fastconformer_hybrid_large_pc_onnx/resolve/9f65d0e57edb24dba08d02635aa04ea091c345d9/';
const CACHE = 'img-asr-1'; // „img-“: ostaje i kad se aplikacija ažurira
const SIZE = 131255950;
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
/* ONNX Runtime u pregledniku ne podržava int8 težine u ConvInteger, samo uint8: x -> x + 128, nula 0 -> 128 (isti rezultat, na istom mjestu u datoteci) */
function patch(u) {
  const td = new TextDecoder(), str = f => td.decode(u.subarray(f.a, f.b));
  const fields = (p, end) => { const out = [], vi = () => { let r = 0, s = 1, x; do { x = u[p++]; r += (x & 127) * s; s *= 128; } while (x & 128); return r; };
    while (p < end) { const tag = vi(), f = Math.floor(tag / 8), w = tag & 7, a0 = p; if (w === 0) { const v = vi(); out.push({f, v, a:a0, b:p}); } else if (w === 2) { const l = vi(); out.push({f, a:p, b:p + l, t:a0 - 1}); p += l; } else p += w === 5 ? 4 : 8; } return out; };
  const g = fields(0, u.length).find(x => x.f === 7), all = fields(g.a, g.b), W = new Set(), Z = new Set();
  all.filter(x => x.f === 1).forEach(n => { const q = fields(n.a, n.b), op = q.find(x => x.f === 4); if (op && str(op) === 'ConvInteger') { const i = q.filter(x => x.f === 1).map(str); W.add(i[1]); Z.add(i[3]); } });
  all.filter(x => x.f === 5).forEach(t => { const q = fields(t.a, t.b), n = str(q.find(x => x.f === 8)), dt = q.find(x => x.f === 2); if (dt.v !== 3) return;
    if (W.has(n)) { u[dt.a] = 2; const d = q.find(x => x.f === 9); for (let i = d.a; i < d.b; i++) u[i] ^= 128; }
    else if (Z.has(n)) { const d = q.find(x => x.f === 5); if (!d || d.b - d.a !== 1) throw new Error('model format'); u[dt.a] = 2; u[d.t] = 0x4a; u[d.a] = 128; } });
  return u;
}
const PART = 16 * 1024 * 1024;
async function small(name) { const c = await caches.open(CACHE), hit = await c.match(HUB + name); if (hit) return hit.arrayBuffer(); const r = await fetch(HUB + name); if (!r.ok) throw new Error('download ' + r.status); await c.put(HUB + name, r.clone()); return r.arrayBuffer(); }
async function grab(name, size) { // u dijelovima, pa prekinuto preuzimanje nastavi gdje je stalo
  const c = await caches.open(CACHE), buf = new Uint8Array(size); let n = 0;
  for (let a = 0; a < size; a += PART) {
    const b = Math.min(size, a + PART), key = HUB + name + '?part=' + a, hit = await c.match(key);
    if (hit) { const x = new Uint8Array(await hit.arrayBuffer()); if (x.length === b - a) { buf.set(x, a); n = b; continue; } }
    const r = await fetch(HUB + name, {headers:{Range:`bytes=${a}-${b - 1}`}, cache:'no-store'}); if (r.status !== 206) throw new Error('download ' + r.status);
    const rd = r.body.getReader(); let p = a, last = 0; for (;;) { const {done, value} = await rd.read(); if (done) break; if (p + value.length > b) throw new Error('download size'); buf.set(value, p); p += value.length; if (p - last > 5e5) { last = p; postMessage({type:'progress', n:p, size}); } }
    if (p !== b) throw new Error('download incomplete'); await c.put(key, new Response(buf.slice(a, b))); n = b;
  }
  return buf;
}
async function load() {
  if (sess) return; importScripts(ORT + 'ort.wasm.min.js'); ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
  const v = new TextDecoder().decode(await small('vocab.txt')); vocab = []; v.split('\n').forEach(l => { const i = l.lastIndexOf(' '); if (i > 0) vocab[+l.slice(i + 1)] = l.slice(0, i); });
  let m = await grab('model.int8.onnx', SIZE); postMessage({type:'init'}); sess = await ort.InferenceSession.create(patch(m), {executionProviders:['wasm'], graphOptimizationLevel:'all'}); m = null;
}
async function run(pcm) {
  const [f, T] = features(pcm), t0 = performance.now();
  const r = await sess.run({[sess.inputNames[0]]:new ort.Tensor('float32', f, [1, MEL, T]), [sess.inputNames[1]]:new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1])});
  const o = r[sess.outputNames[0]], [, L, V] = o.dims, d = o.data, blank = vocab.indexOf('<blk>'); let prev = -1, s = '';
  for (let t = 0; t < L; t++) { let b = 0; for (let k = 1; k < V; k++) if (d[t * V + k] > d[t * V + b]) b = k; if (b !== prev && b !== blank) s += vocab[b] || ''; prev = b; }
  return {text:s.replace(/▁/g, ' ').trim(), ms:Math.round(performance.now() - t0)};
}
onmessage = async e => {
  const {id, type, pcm} = e.data;
  try { busy = (busy || Promise.resolve()).catch(() => {}).then(load); await busy; if (type === 'load') postMessage({type:'ready', id}); else postMessage({type:'text', id, ...(await run(pcm))}); }
  catch (err) { postMessage({type:'error', id, msg:String(err && err.message || err)}); }
};
