'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const DAYS = ['Ponedjeljak','Utorak','Srijeda','Četvrtak','Petak','Subota','Nedjelja'];
const SLOTS = [['b','Doručak'],['l','Ručak'],['d','Večera']];
const CATS = [['Chicken','Piletina'],['Seafood','Riba'],['Vegetarian','Vegetarijansko'],['Vegan','Vegansko'],['Side','Prilozi'],['Starter','Predjela'],['Dessert','Slatko']];
const PRESET_TAGS = ['Doručak','Ručak','Večera','Slatko','Brzo','Proteini','Vegan'];
const API = 'https://www.themealdb.com/api/json/v1/1/';
const AISLES = [['produce','🥦','Voće i povrće'],['bakery','🍞','Pekara'],['meat','🥩','Meso i riba'],['dairy','🧀','Mliječno i jaja'],['pantry','🥫','Suho i začini'],['other','🛒','Ostalo']];
const AKW = {
  pantry:'sirće|sirce|ocat|vinegar|brašn|brasn|šećer|secer|sol!|soli!|papar|ulj|riž|riza|tjestenin|makaron|zob|grah|leć|lec|slanutak|med!|meda!|začin|zacin|soda|prašak|prasak|kakao|čokolad|cokolad|orah|badem|flour|sugar|salt|pepper|oil|rice|pasta|oats|beans|lentil|honey|spice|cocoa|chocolate|nuts|almond|cumin|cinnamon|cimet|vanil|kvasac|yeast|keks|biscuit|bijeli luk u prahu',
  dairy:'mlijek|mleko|sir|jogurt|jaje|jaja|jaj|maslac|vrhnje|mileram|skut|kajmak|milk|cheese|yogurt|yoghurt|egg|butter|cream|feta|mozzarella|parmesan|halloumi',
  meat:'pileć|pilet|puret|govedin|svinjetin|mljeven|riba|ribe|ribu|losos|tunj|škamp|skamp|šunk|sunk|slanin|kobasic|meso|mesa|chicken|beef|pork|salmon|tuna|shrimp|prawn|fish|bacon|turkey|lamb|mince|sausage|ham',
  bakery:'kruh|hljeb|hleb|peciv|tortilj|lepinj|bread|bun!|buns!|wrap|tortilla|pita',
  produce:'brokul|mrkv|luk|češnjak|cesnjak|paradajz|rajčic|krastavac|krastavc|paprik|krompir|salat|špinat|spinat|tikvic|patlidžan|patlidzan|gljiv|limun|jabuk|banan|naranč|narandž|jagod|borovnic|malin|avokado|voće|voce|povrće|povrce|celer|kupus|cvekl|đumbir|djumbir|peršun|persun|kopar|bosiljak|mint|menta|broccoli|carrot|onion|garlic|tomato|cucumber|pepper|potato|lettuce|spinach|zucchini|courgette|mushroom|lemon|apple|orange|berry|berries|avocado|ginger|parsley|basil|celery|cabbage|lime|coriander|cilantro|chilli|chili|kale|pear|kruška|kruska|grožđ|grozd'
};
const AREG = {}; for (const k in AKW) AREG[k] = new RegExp('(^|[^a-zčćžšđ])(' + AKW[k].split('|').map(w => w.endsWith('!') ? w.slice(0, -1) + '($|[^a-zčćžšđ])' : w).join('|') + ')', 'i');
function aisleOf(name) { for (const k of ['pantry','dairy','meat','bakery','produce']) if (AREG[k].test(name)) return k; return 'other'; }

/* ---------- pohrana (IndexedDB) ---------- */
let dbp;
const idb = () => dbp = dbp || new Promise((ok, no) => {
  const r = indexedDB.open('recepti', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const DB = {
  async get(k) { const db = await idb(); return new Promise((ok, no) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
  async set(k, v) { const db = await idb(); return new Promise((ok, no) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
};
let S = {recipes:[], shop:[], plan:{}};
let saveT;
function save() { if (syOn()) { SY.dirty = true; DB.set('sync', SY).catch(() => {}); } clearTimeout(saveT); saveT = setTimeout(flush, 120); }
function flush() { clearTimeout(saveT); return DB.set('state', JSON.parse(JSON.stringify(S))).then(() => { if (syOn() && SY.dirty) syncSoon(); }).catch(() => toast('Spremanje nije uspjelo')); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else { if (ui.wakeOn && !ui.wake) wakeReq(); syncNow(); } });

/* ---------- sinhronizacija (Supabase, nije obavezno) ---------- */
let SY = {}, syT;
const syOn = () => !!(SY.url && SY.key && SY.code);
const syH = () => ({apikey:SY.key, Authorization:'Bearer ' + SY.key, 'Content-Type':'application/json'});
const SY_SQL = `create table if not exists public.sync (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.sync enable row level security;
create policy app_all on public.sync for all to anon using (true) with check (true);
grant select, insert, update on public.sync to anon;`;
async function syPull() {
  const r = await fetch(`${SY.url}/rest/v1/sync?id=eq.${encodeURIComponent(SY.code)}&select=data,updated_at`, {headers:syH()});
  if (!r.ok) throw new Error(r.status); return (await r.json())[0] || null;
}
async function syPush() {
  const t = new Date().toISOString();
  const r = await fetch(`${SY.url}/rest/v1/sync?on_conflict=id`, {method:'POST', headers:{...syH(), Prefer:'resolution=merge-duplicates,return=minimal'}, body:JSON.stringify({id:SY.code, data:S, updated_at:t})});
  if (!r.ok) throw new Error(r.status);
  SY.last = t; SY.dirty = false; await DB.set('sync', SY);
}
function syncSoon() { clearTimeout(syT); syT = setTimeout(() => syncNow(), 4000); }
function syStatus(t) { const el = $('#systatus'); if (el) el.textContent = t; }
async function syncNow() {
  if (!syOn() || ui.syncing || ui.view === 'edit') return;
  ui.syncing = true; syStatus('Sinhroniziram…');
  try {
    const rem = await syPull();
    if (!rem) await syPush();
    else {
      const changed = Date.parse(rem.updated_at) !== (SY.last ? Date.parse(SY.last) : -1);
      const empty = !S.recipes.length && !S.shop.length;
      if (!changed) { if (SY.dirty) await syPush(); }
      else if (!SY.dirty || empty) {
        S = normalize(rem.data); SY.last = rem.updated_at; SY.dirty = false;
        await DB.set('state', S); await DB.set('sync', SY); render();
      } else { ui.syncing = false; syConflict(); return; }
    }
    SY.at = Date.now(); await DB.set('sync', SY); syStatus('Sinhronizirano ' + new Date().toLocaleTimeString('bs', {hour:'2-digit', minute:'2-digit'}));
  } catch { syStatus('Sinhronizacija nije uspjela (provjeri internet i podatke)'); }
  ui.syncing = false;
}
function syConflict() {
  modal(`<h3>Podaci se razlikuju</h3><p class="muted" style="font-size:14px;line-height:1.45;margin-bottom:12px">Na drugom uređaju (ili u oblaku) ima drugačijih podataka nego na ovom telefonu. Koje želiš zadržati?</p>
  <button class="btn" style="margin-top:0" data-a="symine">Zadrži ovaj telefon</button><button class="btn s" data-a="sytheirs">Uzmi iz oblaka</button>`);
}
function normalize(s) {
  s = s && typeof s === 'object' ? s : {};
  const o = {recipes:Array.isArray(s.recipes) ? s.recipes : [], shop:Array.isArray(s.shop) ? s.shop : [], plan:s.plan && typeof s.plan === 'object' ? s.plan : {}};
  o.shop = o.shop.map(i => {
    if (i.name !== undefined) return i;
    const p = parseLine(i.text || ''); const b = p.qty != null ? toBase(p, 1) : null;
    return {id:i.id || uid(), name:p.name, qty:b ? b.q : null, unit:b ? b.u : '', aisle:aisleOf(p.name), done:!!i.done, from:i.from ? [i.from] : []};
  });
  return o;
}

/* ---------- stanje UI ---------- */
const ui = {tab:'recipes', view:null, id:null, q:'', filter:'all', sel:new Set(), tg:null, week:0, cat:'Chicken', draft:null, dm:null, timers:[], wake:null, wakeOn:false};
const cache = {};

/* ---------- pomoćne ---------- */
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2400); }
function modal(html) { const m = $('#modal'); m.innerHTML = '<div class="sheet">' + html + '</div>'; m.hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
const img = u => u ? `style="background-image:url('${esc(u)}')"` : '';
const recipe = id => S.recipes.find(r => r.id === id);
const lines = r => (r.ingredients || '').split('\n').map(s => s.trim()).filter(Boolean);
const isHead = s => /^#/.test(s) || /:$/.test(s);
const headText = s => s.replace(/^#+\s*/, '').replace(/:$/, '');
function dkey(d) { return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function weekStart(off) { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; }
async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); }
const planEntry = v => !v ? null : typeof v === 'string' ? {id:v, f:1} : v;
const dec = s => { const t = document.createElement('textarea'); t.innerHTML = String(s ?? ''); return t.value.replace(/<[^>]+>/g, '').trim(); };

/* ---------- parsiranje sastojaka ---------- */
const FR = {'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3};
const UNITS = {g:'g',gr:'g',kg:'kg',dag:'dag',ml:'ml',dl:'dl',cl:'cl',l:'l','žlica':'žlica','žlice':'žlica','žlicu':'žlica','žl':'žlica','žličica':'žličica','žličice':'žličica','žličicu':'žličica','žlč':'žličica',kom:'kom',komad:'kom',komada:'kom','šalica':'šalica','šalice':'šalica','šolja':'šalica','šolje':'šalica',cup:'šalica',cups:'šalica',tbsp:'žlica',tsp:'žličica',oz:'oz',lb:'lb',prstohvat:'prstohvat',pinch:'prstohvat',pk:'pk','režanj':'režanj','režnja':'režanj','režnjeva':'režanj',glavica:'glavica',glavice:'glavica'};
const num = s => parseFloat(String(s).replace(',', '.'));
function parseLine(raw) {
  let s = raw.trim().replace(/(\d+)\s*([½¼¾⅓⅔])/, (_, a, b) => +a + FR[b]).replace(/^([½¼¾⅓⅔])/, (_, b) => FR[b]);
  let m, q, q2 = null, rest;
  if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/))) { q = +m[1] + m[2] / m[3]; rest = m[4]; }
  else if ((m = s.match(/^(\d+)\/(\d+)\s*(.*)$/))) { q = m[1] / m[2]; rest = m[3]; }
  else if ((m = s.match(/^(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)\s*(.*)$/))) { q = num(m[1]); q2 = num(m[2]); rest = m[3]; }
  else if ((m = s.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/))) { q = num(m[1]); rest = m[2]; }
  else return {raw, qty:null, qty2:null, unit:'', uraw:'', name:s};
  let unit = '', uraw = '';
  const um = rest.match(/^([A-Za-zČčĆćŽžŠšĐđ]+)\.?(?:\s+|$|(?=\/))(.*)$/);
  if (um && UNITS[um[1].toLowerCase()]) { unit = UNITS[um[1].toLowerCase()]; uraw = um[1]; rest = um[2]; }
  rest = rest.replace(/^\/\s*[\d.,]+\s*[a-z]+\s*/i, '').replace(/^(of|od)\s+/i, '').trim();
  return {raw, qty:q, qty2:q2, unit, uraw, name:rest || s};
}
function fmt(n) {
  if (n >= 10) return String(Math.round(n));
  const w = Math.floor(n), f = n - w;
  if (f < .04) return String(w || 0); if (f > .96) return String(w + 1);
  for (const [v, c] of [[.25,'¼'],[.5,'½'],[.75,'¾'],[1/3,'⅓'],[2/3,'⅔']]) if (Math.abs(f - v) < .04) return (w || '') + c;
  return String(Math.round(n * 10) / 10).replace('.', ',');
}
function toBase(p, f) {
  const q = (p.qty2 ? (p.qty + p.qty2) / 2 : p.qty) * f;
  return ({kg:[1000,'g'], g:[1,'g'], dag:[10,'g'], l:[1000,'ml'], dl:[100,'ml'], cl:[10,'ml'], ml:[1,'ml']}[p.unit] ? (k => ({q:q * k[0], u:k[1]}))({kg:[1000,'g'], g:[1,'g'], dag:[10,'g'], l:[1000,'ml'], dl:[100,'ml'], cl:[10,'ml'], ml:[1,'ml']}[p.unit]) : {q, u:p.unit});
}
function showQty(q, u) { if (u === 'g' && q >= 1000) return [q / 1000, 'kg']; if (u === 'ml' && q >= 1000) return [q / 1000, 'l']; return [q, u]; }
function lineText(p, f) {
  if (p.qty == null) return p.name;
  if (p.qty2) return [fmt(p.qty * f) + '–' + fmt(p.qty2 * f), p.uraw, p.name].filter(Boolean).join(' ');
  let q = p.qty * f, u = p.uraw;
  if (p.unit === 'g' && q >= 1000) { q /= 1000; u = 'kg'; } else if (p.unit === 'ml' && q >= 1000) { q /= 1000; u = 'l'; }
  return [fmt(q), u, p.name].filter(Boolean).join(' ');
}
function shopText(i) { if (i.qty == null) return i.name; const [q, u] = showQty(i.qty, i.unit); return [fmt(q), u, i.name].filter(Boolean).join(' '); }

/* ---------- kupovina ---------- */
function addToShop(items, from) {
  let n = 0;
  items.forEach(({p, f}) => {
    const key = p.name.toLowerCase();
    if (p.qty == null) {
      const ex = S.shop.find(i => !i.done && i.qty == null && i.name.toLowerCase() === key);
      if (ex) { if (from && !ex.from.includes(from)) ex.from.push(from); }
      else S.shop.push({id:uid(), name:p.name, qty:null, unit:'', aisle:aisleOf(p.name), done:false, from:from ? [from] : []});
    } else {
      const b = toBase(p, f);
      const ex = S.shop.find(i => !i.done && i.qty != null && i.name.toLowerCase() === key && i.unit === b.u);
      if (ex) { ex.qty += b.q; if (from && !ex.from.includes(from)) ex.from.push(from); }
      else S.shop.push({id:uid(), name:p.name, qty:b.q, unit:b.u, aisle:aisleOf(p.name), done:false, from:from ? [from] : []});
    }
    n++;
  });
  save(); return n;
}

/* ---------- skaliranje ---------- */
const PAN0 = {shape:'round', d:24, l:30, w:20};
function newDraft() { return {id:uid(), title:'', time:'', mode:'servings', servings:'', pan:{...PAN0}, ingredients:'', steps:'', img:'', tags:[], fav:false, nut:{kcal:'', p:'', c:'', f:''}}; }
function fullRecipe(r) { return {...newDraft(), ...r, pan:{...PAN0, ...(r.pan || {})}, nut:{kcal:'', p:'', c:'', f:'', ...(r.nut || {})}, tags:[...(r.tags || [])]}; }
function initTg(r) { ui.tg = {n:+r.servings || 0, pan:{...PAN0, ...(r.pan || {})}}; }
const area = x => x.shape === 'rect' ? (+x.l || 0) * (+x.w || 0) : Math.PI * Math.pow((+x.d || 0) / 2, 2);
function factor(r) {
  if (!ui.tg) return 1;
  if (r.mode === 'pan') { const b = area({...PAN0, ...(r.pan || {})}), c = area(ui.tg.pan); return b && c ? c / b : 1; }
  const base = +r.servings || 0; return base && ui.tg.n ? ui.tg.n / base : 1;
}
const panText = p => p.shape === 'rect' ? `${p.l}×${p.w} cm` : `Ø ${p.d} cm`;
const unitWord = (r, n) => r.mode === 'cups' ? (n === 1 ? 'čaša' : (n >= 2 && n <= 4 ? 'čaše' : 'čaša')) : (n === 1 ? 'porcija' : (n >= 2 && n <= 4 ? 'porcije' : 'porcija'));
function baseChip(r) {
  if (r.mode === 'pan') return panText({...PAN0, ...(r.pan || {})});
  return r.servings ? `${r.servings} ${unitWord(r, +r.servings)}` : '';
}

/* ---------- prikazi ---------- */
function allTags() { const t = new Set(); S.recipes.forEach(r => (r.tags || []).forEach(x => t.add(x))); return [...t].sort(); }
function vRecipes() {
  const tags = allTags();
  return `<div class="top"><h1 style="margin:0">Recepti</h1><button class="link" data-a="settings" aria-label="Postavke">⋯</button></div>
  <div class="field"><input id="q" type="search" placeholder="Pretraži recepte" value="${esc(ui.q)}"></div>
  <div class="scrollx"><button class="chip ${ui.filter==='all'?'on':''}" data-a="flt" data-id="all">Sve</button><button class="chip ${ui.filter==='fav'?'on':''}" data-a="flt" data-id="fav">♥ Favoriti</button>${tags.map(t => `<button class="chip ${ui.filter===t?'on':''}" data-a="flt" data-id="${esc(t)}">${esc(t)}</button>`).join('')}</div>
  <div id="rgrid">${recipeGrid()}</div>
  <button class="fab" data-a="addmenu" aria-label="Dodaj recept">+</button>`;
}
function recipeGrid() {
  const q = ui.q.trim().toLowerCase();
  const list = S.recipes.filter(r => (ui.filter === 'all' || (ui.filter === 'fav' ? r.fav : (r.tags || []).includes(ui.filter))) && (!q || r.title.toLowerCase().includes(q) || (r.ingredients || '').toLowerCase().includes(q)));
  if (!S.recipes.length) return `<div class="empty"><b>📖</b>Još nema recepata.<br>Dodaj svoj dugmetom + ili pogledaj tab „Otkrij“.</div>`;
  if (!list.length) return `<div class="empty">Ništa nije nađeno.</div>`;
  return `<div class="grid">${list.map(r => `<button class="card" data-a="open" data-id="${r.id}">
    <div class="im" ${img(r.img)}>${r.img ? '' : '🍽️'}</div><div class="t">${r.fav ? '♥ ' : ''}${esc(r.title)}</div>
    <div class="m">${[r.time ? esc(r.time) + ' min' : '', esc(baseChip(r))].filter(Boolean).join(' · ')}</div></button>`).join('')}</div>`;
}
function scaleBox(r) {
  const t = ui.tg;
  if (r.mode === 'pan') {
    const p = t.pan;
    return `<div class="chips" style="margin:0 0 8px"><button class="chip ${p.shape==='round'?'on':''}" data-a="tshape" data-id="round">Okrugli</button><button class="chip ${p.shape==='rect'?'on':''}" data-a="tshape" data-id="rect">Pravokutni</button></div>
    <div class="row">${p.shape === 'round'
      ? `<span class="muted">Ø</span><input class="num" data-t="d" inputmode="decimal" value="${esc(p.d)}"><span class="muted">cm</span>`
      : `<input class="num" data-t="l" inputmode="decimal" value="${esc(p.l)}"><span class="muted">×</span><input class="num" data-t="w" inputmode="decimal" value="${esc(p.w)}"><span class="muted">cm</span>`}</div>`;
  }
  return `<div class="row"><button class="step-b" data-a="tstep" data-id="-1">−</button><b class="big">${t.n}</b><button class="step-b" data-a="tstep" data-id="1">+</button><span class="muted">${unitWord(r, t.n)}</span></div>`;
}
function scaleCard(r) {
  if (r.mode !== 'pan' && !(+r.servings > 0)) return '';
  const lbl = r.mode === 'pan' ? 'Kalup' : r.mode === 'cups' ? 'Broj čaša' : 'Porcije';
  return `<div class="scale"><div class="row" style="margin-bottom:8px"><span class="sec" style="margin:0">${lbl}</span><span class="sp"></span><span class="muted" style="font-size:12px">original: ${esc(baseChip(r))}</span><button class="link" data-a="treset">↺</button></div>
  <div id="scalebox">${scaleBox(r)}</div><div id="fac" class="muted" style="font-size:12px;margin-top:6px">${facText(r)}</div></div>`;
}
function facText(r) {
  const f = factor(r); if (Math.abs(f - 1) < .005) return 'Količine su kao u originalu.';
  return `Količine ×${(Math.round(f * 100) / 100).toString().replace('.', ',')}` + (r.mode === 'pan' ? ' – vrijeme pečenja se može razlikovati, prati recept i provjeri čačkalicom.' : '');
}
function ingHTML(r) {
  const f = factor(r), ls = lines(r);
  const body = ls.map((raw, i) => isHead(raw) ? `<div class="sec">${esc(headText(raw))}</div>` :
    `<button class="item" data-a="tsel" data-id="${i}"><span class="cb ${ui.sel.has(i)?'on':''}">${ui.sel.has(i)?'✓':''}</span><span class="tx">${esc(lineText(parseLine(raw), f))}</span></button>`).join('');
  const n = ls.filter((raw, i) => !isHead(raw) && ui.sel.has(i)).length;
  return (body || '<p class="muted">Nema sastojaka.</p>') + `<button class="btn" data-a="addshop" data-id="${r.id}" ${n ? '' : 'disabled'}>＋ Dodaj u kupovinu (${n})</button>`;
}
function stepsHTML(r) {
  return (r.steps || '').split('\n').map(s => s.trim()).filter(Boolean).map((s, i) => {
    let min = 0, m;
    if ((m = s.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*(?:sat|sata|sati|h)\b/i))) min = +(m[2] || m[1]) * 60;
    else if ((m = s.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*(?:min|minut|minuta|minute|minuti|minutes)\b/i))) min = +(m[2] || m[1]);
    return `<div class="step"><span class="n">${i + 1}</span><div>${esc(s)}${min ? `<br><button class="tm" data-a="timer" data-min="${min}" data-l="${esc(r.title)} · korak ${i + 1}">⏱ Tajmer ${min >= 60 && min % 60 === 0 ? min / 60 + ' h' : min + ' min'}</button>` : ''}</div></div>`;
  }).join('');
}
function nutText(r) {
  const n = r.nut || {}; const a = [];
  if (n.kcal) a.push(esc(n.kcal) + ' kcal'); if (n.p) a.push('B ' + esc(n.p) + ' g'); if (n.c) a.push('UH ' + esc(n.c) + ' g'); if (n.f) a.push('M ' + esc(n.f) + ' g');
  return a.length ? `<div class="sec">Po porciji</div><div class="chips">${a.map(x => `<span class="chip">${x}</span>`).join('')}</div>` : '';
}
function vRecipe() {
  const r = recipe(ui.id); if (!r) { ui.view = null; return vRecipes(); }
  return `<div class="top"><button class="link" data-a="back">‹ Recepti</button><div><button class="link" data-a="fav" data-id="${r.id}" style="font-size:20px">${r.fav ? '♥' : '♡'}</button> <button class="link" data-a="edit" data-id="${r.id}">Uredi</button></div></div>
  <div class="hero" ${img(r.img)}>${r.img ? '' : '🍽️'}</div>
  <h2>${esc(r.title)}</h2>
  <div class="chips">${r.time ? `<span class="chip">${esc(r.time)} min</span>` : ''}${baseChip(r) ? `<span class="chip">${esc(baseChip(r))}</span>` : ''}${(r.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join('')}${r.src ? `<span class="chip">${esc(r.src)}</span>` : ''}</div>
  ${nutText(r)}
  ${scaleCard(r)}
  <div class="sec">Sastojci</div><div id="ings">${ingHTML(r)}</div>
  <button class="btn s" data-a="toplan" data-id="${r.id}">Dodaj u plan ishrane</button>
  ${r.steps ? `<div class="sec">Priprema</div>${'wakeLock' in navigator ? `<button class="btn s" style="margin-top:0" data-a="wake">${ui.wakeOn ? '☀️ Ekran ostaje upaljen (isključi)' : '☀️ Ne gasi ekran dok kuham'}</button>` : ''}<div>${stepsHTML(r)}</div>` : ''}
  <div style="height:20px"></div><button class="link d" data-a="del" data-id="${r.id}">Obriši recept</button>`;
}
function refreshScale(box) {
  const r = recipe(ui.id); if (!r) return;
  if (box && $('#scalebox')) $('#scalebox').innerHTML = scaleBox(r);
  if ($('#fac')) $('#fac').textContent = facText(r);
  if ($('#ings')) $('#ings').innerHTML = ingHTML(r);
}
function vEdit() {
  const r = ui.draft, m = r.mode;
  const tagSet = [...new Set([...PRESET_TAGS, ...allTags(), ...r.tags])];
  return `<div class="top"><button class="link" data-a="cancel">Odustani</button><button class="link" data-a="save"><b>Spremi</b></button></div>
  <h1>${S.recipes.some(x => x.id === r.id) ? 'Uredi recept' : 'Novi recept'}</h1>
  <div class="hero" ${img(r.img)}>${r.img ? '' : '🍽️'}</div>
  <div class="two" style="margin:10px 0 16px">
    <button class="btn s" style="margin:0" data-a="findimg">🔍 Nađi sliku</button>
    <label class="btn s" style="margin:0">📷 Moja slika<input id="file" type="file" accept="image/*" hidden></label>
  </div>
  <div class="field"><label>Naziv</label><input id="f-title" value="${esc(r.title)}" placeholder="npr. Čokoladni kolač"></div>
  <div class="field"><label>Vrijeme (min)</label><input id="f-time" inputmode="numeric" value="${esc(r.time)}"></div>
  <div class="field"><label>Količine se prilagođavaju po</label><div class="seg">${[['servings','Porcijama'],['pan','Kalupu'],['cups','Čašama']].map(([k, n]) => `<button class="${m===k?'on':''}" data-a="mode" data-id="${k}">${n}</button>`).join('')}</div></div>
  ${m === 'pan' ? `<div class="field"><div class="chips" style="margin:0 0 8px"><button class="chip ${r.pan.shape==='round'?'on':''}" data-a="dshape" data-id="round">Okrugli</button><button class="chip ${r.pan.shape==='rect'?'on':''}" data-a="dshape" data-id="rect">Pravokutni</button></div>
    <label>Kalup za koji su količine napisane (cm)</label>${r.pan.shape === 'round'
      ? `<input id="f-d" inputmode="decimal" placeholder="promjer, npr. 24" value="${esc(r.pan.d)}">`
      : `<div class="two"><input id="f-l" inputmode="decimal" placeholder="dužina" value="${esc(r.pan.l)}"><input id="f-w" inputmode="decimal" placeholder="širina" value="${esc(r.pan.w)}"></div>`}</div>`
    : `<div class="field"><label>${m === 'cups' ? 'Za koliko čaša su količine napisane' : 'Za koliko porcija su količine napisane'}</label><input id="f-serv" inputmode="numeric" value="${esc(r.servings)}"></div>`}
  <div class="field"><label>Oznake</label><div class="chips">${tagSet.map(t => `<button class="chip ${r.tags.includes(t)?'on':''}" data-a="tag" data-id="${esc(t)}">${esc(t)}</button>`).join('')}<button class="chip" data-a="newtag">＋ nova</button></div></div>
  <div class="field"><label>Sastojci (svaki u novi red; red koji završava sa „:“ postaje naslov, npr. „Za biskvit:“)</label><textarea id="f-ing" placeholder="400 g pileća prsa&#10;1 brokula&#10;2 žlice maslinovog ulja">${esc(r.ingredients)}</textarea></div>
  <div class="field"><label>Priprema (svaki korak u novi red)</label><textarea id="f-steps" style="min-height:160px">${esc(r.steps)}</textarea></div>
  <div class="sec">Nutritivne vrijednosti po porciji (nije obavezno)</div>
  <div class="two"><div class="field"><label>kcal</label><input id="n-kcal" inputmode="decimal" value="${esc(r.nut.kcal)}"></div><div class="field"><label>Bjelančevine (g)</label><input id="n-p" inputmode="decimal" value="${esc(r.nut.p)}"></div>
  <div class="field"><label>Ugljikohidrati (g)</label><input id="n-c" inputmode="decimal" value="${esc(r.nut.c)}"></div><div class="field"><label>Masti (g)</label><input id="n-f" inputmode="decimal" value="${esc(r.nut.f)}"></div></div>`;
}
function readForm() {
  const d = ui.draft; if (!d || !$('#f-title')) return;
  const v = id => $(id) ? $(id).value : undefined;
  d.title = v('#f-title'); d.time = v('#f-time'); d.ingredients = v('#f-ing'); d.steps = v('#f-steps');
  if ($('#f-serv')) d.servings = v('#f-serv');
  if ($('#f-d')) d.pan.d = v('#f-d'); if ($('#f-l')) d.pan.l = v('#f-l'); if ($('#f-w')) d.pan.w = v('#f-w');
  d.nut = {kcal:v('#n-kcal'), p:v('#n-p'), c:v('#n-c'), f:v('#n-f')};
}
function vShop() {
  const open = S.shop.filter(i => !i.done), done = S.shop.filter(i => i.done);
  const row = i => `<div class="item ${i.done?'done':''}"><button class="row sp" style="text-align:left" data-a="tshop" data-id="${i.id}"><span class="cb ${i.done?'on':''}">${i.done?'✓':''}</span><span class="sp"><span class="tx">${esc(shopText(i))}</span>${i.from && i.from.length && !i.done ? `<small class="muted" style="display:block;font-size:11px">${esc(i.from.slice(0, 2).join(', '))}${i.from.length > 2 ? '…' : ''}</small>` : ''}</span></button><button class="ai" data-a="cyc" data-id="${i.id}" aria-label="Promijeni odjeljak">${(AISLES.find(a => a[0] === i.aisle) || AISLES[5])[1]}</button></div>`;
  const groups = AISLES.map(([k, e, n]) => [e, n, open.filter(i => (i.aisle || 'other') === k)]).filter(g => g[2].length);
  return `<h1>Kupovina</h1>
  <form id="shopform" class="row field"><input id="shopin" placeholder="npr. 2 jaja ili mlijeko" autocomplete="off"><button class="btn" style="width:auto;margin:0;padding:12px 18px">＋</button></form>
  ${groups.map(([e, n, it]) => `<div class="sec">${e} ${n}</div>${it.map(row).join('')}`).join('')}
  ${!S.shop.length ? `<div class="empty"><b>🛒</b>Lista je prazna.<br>Otvori recept i dodaj sastojke jednim dodirom.</div>` : ''}
  ${done.length ? `<div class="sec">Kupljeno</div>${done.map(row).join('')}<button class="link d" data-a="cleardone">Obriši kupljeno</button>` : ''}`;
}
function vPlan() {
  const st = weekStart(ui.week), today = dkey(new Date());
  const fmtD = d => d.getDate() + '.' + (d.getMonth()+1) + '.';
  const en = new Date(st); en.setDate(en.getDate() + 6);
  let days = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(st); d.setDate(d.getDate() + i); const k = dkey(d); let kcal = 0;
    const slots = SLOTS.map(([s, lb]) => {
      const e = planEntry((S.plan[k] || {})[s]), r = e && recipe(e.id);
      if (r && +r.nut?.kcal) kcal += +r.nut.kcal;
      return `<button class="slot" data-a="slot" data-k="${k}" data-s="${s}"><span class="lb">${lb}</span>` +
        (r ? `<span class="th" ${img(r.img)}></span><span style="flex:1">${esc(r.title)}${Math.abs(e.f - 1) > .005 ? ` <small class="muted">×${(Math.round(e.f * 100) / 100).toString().replace('.', ',')}</small>` : ''}</span><span class="x" data-a="unslot" data-k="${k}" data-s="${s}">✕</span>` : `<span class="muted">＋</span>`) + `</button>`;
    }).join('');
    days += `<div class="day ${k===today?'today':''}"><h3>${DAYS[i]} <small>${fmtD(d)}${kcal ? ' · ' + Math.round(kcal) + ' kcal' : ''}</small></h3>${slots}</div>`;
  }
  return `<h1>Plan ishrane</h1>
  <div class="top"><button class="link" data-a="wk" data-id="-1">‹</button><b>${fmtD(st)} – ${fmtD(en)}</b><button class="link" data-a="wk" data-id="1">›</button></div>
  ${days}<button class="btn" data-a="weekshop">🛒 Dodaj sastojke sedmice u kupovinu</button>`;
}
function vDiscover() {
  return `<h1>Otkrij</h1>
  <div class="scrollx">${CATS.map(([k, n]) => `<button class="chip ${ui.cat===k?'on':''}" data-a="cat" data-id="${k}">${n}</button>`).join('')}</div>
  <div id="dgrid"><div class="spin">Učitavam…</div></div>
  <p class="muted" style="font-size:12px;margin-top:18px">Izvor: TheMealDB (besplatna baza recepata, na engleskom).</p>`;
}
async function fillDiscover() {
  const cat = ui.cat; if (!$('#dgrid')) return;
  try {
    const key = 'c:' + cat; cache[key] = cache[key] || (await getJSON(API + 'filter.php?c=' + cat)).meals || [];
    if (ui.cat !== cat || !$('#dgrid')) return;
    $('#dgrid').innerHTML = `<div class="grid">${cache[key].map(m => `<button class="card" data-a="dopen" data-id="${m.idMeal}"><div class="im" ${img(m.strMealThumb + '/preview')}></div><div class="t">${esc(m.strMeal)}</div></button>`).join('')}</div>`;
  } catch { if ($('#dgrid')) $('#dgrid').innerHTML = `<div class="empty">Nema interneta ili servis ne radi.<br>Pokušaj ponovo kasnije.</div>`; }
}
function vDmeal() {
  const m = ui.dm;
  if (!m) return `<div class="top"><button class="link" data-a="back">‹ Nazad</button></div><div class="spin">Učitavam…</div>`;
  const saved = S.recipes.some(r => r.mid === m.id);
  return `<div class="top"><button class="link" data-a="back">‹ Nazad</button></div>
  <div class="hero" ${img(m.img)}></div><h2>${esc(m.title)}</h2>
  <div class="chips"><span class="chip">${esc(m.cat)}</span>${m.area ? `<span class="chip">${esc(m.area)}</span>` : ''}</div>
  <button class="btn" data-a="dsave" ${saved ? 'disabled' : ''}>${saved ? '✓ Spremljeno u moje recepte' : '＋ Spremi u moje recepte'}</button>
  <div class="sec">Sastojci</div>${m.ingredients.split('\n').map(t => `<div class="item"><span class="tx">${esc(t)}</span></div>`).join('')}
  <div class="sec">Priprema</div><div class="steps">${esc(m.steps)}</div>`;
}

/* ---------- render ---------- */
const VIEWS = {recipes:vRecipes, recipe:vRecipe, edit:vEdit, shop:vShop, plan:vPlan, discover:vDiscover, dmeal:vDmeal};
function render(top) {
  const v = ui.view || ui.tab;
  $('#main').innerHTML = VIEWS[v]();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.id === ui.tab));
  const n = S.shop.filter(i => !i.done).length, bd = $('#badge');
  bd.textContent = n; bd.style.display = n ? 'flex' : 'none';
  $('#tabs').style.display = v === 'edit' ? 'none' : 'flex';
  if (top) window.scrollTo(0, 0);
  if (v === 'discover') fillDiscover();
}
function go(view, id) {
  ui.view = view; ui.id = id ?? null;
  if (view === 'recipe') { const r = recipe(id); if (r) { initTg(r); ui.sel = new Set(lines(r).map((_, i) => i)); } }
  render(true);
}

/* ---------- slike ---------- */
async function findImages(q) {
  const out = [];
  try { const r = await getJSON(API + 'search.php?s=' + encodeURIComponent(q)); (r.meals || []).slice(0, 4).forEach(m => out.push(m.strMealThumb)); } catch {}
  try {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' + encodeURIComponent(q + ' food dish') + '&prop=imageinfo&iiprop=url&iiurlwidth=700&format=json&origin=*';
    const r = await getJSON(u);
    Object.values(r.query?.pages || {}).forEach(p => { const t = p.imageinfo?.[0]?.thumburl; if (t && /\.(jpe?g)$/i.test(t)) out.push(t); });
  } catch {}
  return out;
}
function imgPicker(q) {
  modal(`<h3>Nađi sliku</h3><form id="imgform" class="row"><input id="imgq" value="${esc(q)}" placeholder="npr. grilled chicken"><button class="btn" style="width:auto;margin:0;padding:12px 16px">Traži</button></form>
  <p class="muted" style="font-size:12px;margin-top:6px">Za bolje rezultate upiši naziv na engleskom.</p><div id="imgres"><div class="spin">Tražim…</div></div>`);
  runImgSearch(q);
}
async function runImgSearch(q) {
  const res = await findImages(q), box = $('#imgres'); if (!box) return;
  box.innerHTML = res.length ? `<div class="pick">${res.map(u => `<div data-a="pickimg" data-u="${esc(u)}" ${img(u)}></div>`).join('')}</div>` : `<div class="empty">Nema rezultata.<br>Probaj drugi naziv ili uslikaj/odaberi svoju sliku.</div>`;
}
function resizeBlob(blob) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .7));
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u;
  });
}
async function localize(url) { // sliku s neta spremi u smanjenom obliku (radi i offline); ako ne ide, ostavi link
  if (!url || url.startsWith('data:')) return url;
  try { const r = await fetch(url, {mode:'cors'}); if (!r.ok) throw 0; return await resizeBlob(await r.blob()); } catch { return url; }
}

/* ---------- uvoz s linka ---------- */
async function importLink(url) {
  let html = null;
  for (const p of [u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), u => 'https://corsproxy.io/?' + encodeURIComponent(u)]) {
    try { const r = await fetch(p(url)); if (r.ok) { html = await r.text(); break; } } catch {}
  }
  if (!html) throw new Error('fetch');
  const doc = new DOMParser().parseFromString(html, 'text/html'); let rec = null;
  const find = n => { if (!n || rec) return; if (Array.isArray(n)) return n.forEach(find); if (n['@graph']) find(n['@graph']); const t = [].concat(n['@type'] || []); if (t.includes('Recipe')) rec = n; };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { find(JSON.parse(s.textContent)); } catch {} });
  if (!rec) throw new Error('norecipe');
  const dur = s => { const m = String(s || '').match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/); return m ? (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
  const flat = x => !x ? [] : typeof x === 'string' ? dec(x).split(/\r?\n/).filter(Boolean) : Array.isArray(x) ? x.flatMap(flat) : x.itemListElement ? flat(x.itemListElement) : x.text ? flat(x.text) : [];
  let im = [].concat(rec.image || [])[0]; if (im && im.url) im = im.url;
  const d = newDraft();
  d.title = dec(rec.name); d.time = String(dur(rec.totalTime) || dur(rec.cookTime) || dur(rec.prepTime) || '');
  d.servings = String(parseInt([].concat(rec.recipeYield || [])[0]) || '');
  d.ingredients = [].concat(rec.recipeIngredient || []).map(dec).join('\n'); d.steps = flat(rec.recipeInstructions).join('\n');
  const kc = parseInt(rec.nutrition?.calories); if (kc) d.nut.kcal = String(kc);
  d.src = new URL(url).hostname.replace(/^www\./, ''); d.img = await localize(typeof im === 'string' ? im : '');
  return d;
}

/* ---------- tajmeri i ekran ---------- */
function drawTimers() {
  const el = $('#timers'); const now = Date.now();
  el.innerHTML = ui.timers.map(t => { const s = Math.max(0, Math.round((t.end - now) / 1000)); return `<div class="tmr ${t.done?'dn':''}"><span>⏱ ${esc(t.label)}</span><b>${t.done ? 'Gotovo!' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')}</b><button data-a="tx" data-id="${t.id}">✕</button></div>`; }).join('');
  el.style.display = ui.timers.length ? 'block' : 'none';
}
function beep() {
  try { const c = ui.ac; if (c) for (let i = 0; i < 4; i++) { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .25; o.start(c.currentTime + i * .45); o.stop(c.currentTime + i * .45 + .25); } } catch {}
  try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch {}
}
function startTimer(min, label) {
  try { ui.ac = ui.ac || new (window.AudioContext || window.webkitAudioContext)(); ui.ac.resume(); } catch {}
  ui.timers.push({id:uid(), label, end:Date.now() + min * 60000, done:false});
  if (!ui.tick) ui.tick = setInterval(() => {
    const now = Date.now(); ui.timers.forEach(t => { if (!t.done && now >= t.end) { t.done = true; beep(); toast('⏱ Gotovo: ' + t.label); } });
    drawTimers(); if (!ui.timers.length) { clearInterval(ui.tick); ui.tick = null; }
  }, 1000);
  drawTimers(); toast('Tajmer pokrenut: ' + min + ' min');
}
async function wakeReq() { try { ui.wake = await navigator.wakeLock.request('screen'); ui.wake.addEventListener('release', () => { ui.wake = null; }); } catch { ui.wakeOn = false; } }

/* ---------- sigurnosna kopija ---------- */
async function exportData() {
  const blob = new Blob([JSON.stringify(S)], {type:'application/json'}), name = 'recepti-' + dkey(new Date()) + '.json';
  const file = new File([blob], name, {type:'application/json'});
  if (navigator.canShare && navigator.canShare({files:[file]})) { try { await navigator.share({files:[file], title:'Recepti – kopija'}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
}
async function settingsSheet() {
  modal(`<h3>Postavke</h3><button class="btn s" style="margin-top:0" data-a="export">⬆︎ Spremi sigurnosnu kopiju</button>
  <label class="btn s">⬇︎ Vrati iz kopije<input id="impfile" type="file" accept=".json,application/json" hidden></label>
  <p class="muted" style="font-size:13px;line-height:1.45;margin-top:10px">Bez sinhronizacije su podaci samo na ovom telefonu. Povremeno spremi kopiju (npr. u iCloud Drive).</p><p class="muted" id="stor" style="font-size:12px;margin-top:8px"></p>
  <div class="sec">Sinhronizacija između uređaja (nije obavezno)</div>` + (syOn()
    ? `<p class="muted" id="systatus" style="font-size:13px;margin-bottom:8px">${SY.at ? 'Zadnje: ' + new Date(SY.at).toLocaleString('bs') : ''}</p>
       <div class="field"><label>Tvoj kod (upiši ga na drugom uređaju)</label><input readonly value="${esc(SY.code)}" onfocus="this.select()"></div>
       <button class="btn s" data-a="synow">↻ Sinhroniziraj sada</button><button class="link d" data-a="syoff">Isključi sinhronizaciju</button>`
    : `<p class="muted" style="font-size:13px;line-height:1.5;margin-bottom:10px">Besplatno preko Supabase: 1) napravi projekt na supabase.com, 2) u „SQL Editor“ zalijepi SQL ispod i klikni Run, 3) u Settings → API kopiraj „Project URL“ i „anon public“ ključ i upiši ih ovdje. Na drugom uređaju upiši isti URL, ključ i kod.</p>
       <button class="btn s" style="margin-top:0" data-a="sysql">Kopiraj SQL</button>
       <div class="field"><label>Project URL</label><input id="sy-url" inputmode="url" placeholder="https://xxxx.supabase.co"></div>
       <div class="field"><label>anon public ključ</label><input id="sy-key" placeholder="eyJ…"></div>
       <div class="field"><label>Kod (ostavi ovaj ili upiši kod s drugog uređaja)</label><input id="sy-code" value="${(crypto.randomUUID ? crypto.randomUUID() : uid() + uid() + uid()).replace(/-/g, '')}"></div>
       <button class="btn" data-a="syon">Uključi sinhronizaciju</button><p class="muted" id="systatus" style="font-size:12px"></p>`));
  try { const e = await navigator.storage.estimate(); const el = $('#stor'); if (el) el.textContent = `Zauzeto: ${(e.usage / 1048576).toFixed(1)} MB · ${S.recipes.length} recepata`; } catch {}
}

/* ---------- događaji ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-a]'); if (!t) { if (e.target.id === 'modal') closeModal(); return; }
  const a = t.dataset.a, id = t.dataset.id;
  switch (a) {
    case 'tab': ui.tab = id; ui.view = null; render(true); break;
    case 'back': ui.view = null; ui.dm = null; render(); break;
    case 'open': go('recipe', id); break;
    case 'fav': { const r = recipe(id); r.fav = !r.fav; save(); render(); break; }
    case 'flt': ui.filter = id; render(); break;
    case 'tsel': ui.sel.has(+id) ? ui.sel.delete(+id) : ui.sel.add(+id); $('#ings').innerHTML = ingHTML(recipe(ui.id)); break;
    case 'tstep': ui.tg.n = Math.max(1, ui.tg.n + +id); refreshScale(true); break;
    case 'tshape': ui.tg.pan.shape = id; refreshScale(true); break;
    case 'treset': initTg(recipe(ui.id)); render(); break;
    case 'addshop': {
      const r = recipe(id), f = factor(r), items = lines(r).map((raw, i) => ({raw, i})).filter(x => !isHead(x.raw) && ui.sel.has(x.i)).map(x => ({p:parseLine(x.raw), f}));
      const n = addToShop(items, r.title); render(); toast(n ? `Dodano u kupovinu: ${n}` : 'Ništa nije odabrano'); break; }
    case 'addmenu': modal(`<h3>Novi recept</h3><button class="btn" style="margin-top:0" data-a="new">✍️ Napiši svoj recept</button><button class="btn s" data-a="linkask">🔗 Uvezi s linka</button>`); break;
    case 'linkask': modal(`<h3>Uvezi s linka</h3><form id="linkform"><input id="linkin" type="url" inputmode="url" placeholder="https://…" autocomplete="off"><button class="btn">Uvezi</button></form><p class="muted" style="font-size:12px;line-height:1.45">Radi s većinom sajtova s receptima. Link se šalje besplatnom posredničkoj usluzi (allorigins.win) koja dohvati stranicu. Nakon uvoza možeš sve urediti.</p>`); break;
    case 'new': closeModal(); ui.draft = newDraft(); go('edit'); break;
    case 'edit': ui.draft = fullRecipe(recipe(id)); go('edit'); break;
    case 'mode': readForm(); ui.draft.mode = id; render(); break;
    case 'dshape': readForm(); ui.draft.pan.shape = id; render(); break;
    case 'tag': { readForm(); const g = ui.draft.tags, i = g.indexOf(id); i >= 0 ? g.splice(i, 1) : g.push(id); render(); break; }
    case 'newtag': { const v = (prompt('Nova oznaka:') || '').trim(); if (v) { readForm(); if (!ui.draft.tags.includes(v)) ui.draft.tags.push(v); render(); } break; }
    case 'cancel': ui.view = recipe(ui.draft.id) ? 'recipe' : null; ui.id = ui.draft.id; render(true); break;
    case 'save': {
      readForm(); const d = ui.draft;
      if (!d.title.trim()) { toast('Upiši naziv recepta'); break; }
      d.title = d.title.trim(); const i = S.recipes.findIndex(r => r.id === d.id);
      i >= 0 ? S.recipes[i] = d : S.recipes.unshift(d); save(); go('recipe', d.id); break; }
    case 'del': if (confirm('Obrisati ovaj recept?')) {
      S.recipes = S.recipes.filter(r => r.id !== id);
      Object.values(S.plan).forEach(day => Object.keys(day).forEach(s => { const e = planEntry(day[s]); if (e && e.id === id) delete day[s]; }));
      save(); ui.view = null; render(true); } break;
    case 'findimg': readForm(); imgPicker(ui.draft.title); break;
    case 'pickimg': { const u = t.dataset.u; closeModal(); toast('Spremam sliku…'); ui.draft.img = await localize(u); render(); break; }
    case 'tshop': { const i = S.shop.find(x => x.id === id); i.done = !i.done; save(); render(); break; }
    case 'cyc': { const i = S.shop.find(x => x.id === id), k = AISLES.findIndex(x => x[0] === (i.aisle || 'other')); i.aisle = AISLES[(k + 1) % AISLES.length][0]; save(); render(); break; }
    case 'cleardone': S.shop = S.shop.filter(i => !i.done); save(); render(); break;
    case 'wk': ui.week += +id; render(); break;
    case 'unslot': { const d = S.plan[t.dataset.k]; if (d) { delete d[t.dataset.s]; save(); render(); } break; }
    case 'slot': {
      if (!S.recipes.length) { toast('Prvo dodaj neki recept'); break; }
      modal(`<h3>Odaberi recept</h3>` + S.recipes.map(r => `<button class="item" data-a="setslot" data-k="${t.dataset.k}" data-s="${t.dataset.s}" data-id="${r.id}"><span style="width:36px;height:36px;border-radius:8px;background:#e5e5ea center/cover;flex:none;background-image:${r.img ? `url('${esc(r.img)}')` : 'none'}"></span><span>${esc(r.title)}</span></button>`).join(''));
      break; }
    case 'setslot': (S.plan[t.dataset.k] = S.plan[t.dataset.k] || {})[t.dataset.s] = {id, f:1}; save(); closeModal(); render(); break;
    case 'toplan': {
      const st = weekStart(0);
      modal(`<h3>Dodaj u plan</h3><div class="field"><label>Dan</label><select id="pd">${DAYS.map((n, i) => { const d = new Date(st); d.setDate(d.getDate() + i); return `<option value="${dkey(d)}">${n} (${d.getDate()}.${d.getMonth()+1}.)</option>`; }).join('')}</select></div>
        <div class="field"><label>Obrok</label><select id="ps">${SLOTS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
        <button class="btn" data-a="planok" data-id="${id}">Dodaj</button>`);
      break; }
    case 'planok': { const k = $('#pd').value; (S.plan[k] = S.plan[k] || {})[$('#ps').value] = {id, f:factor(recipe(id))}; save(); closeModal(); toast('Dodano u plan'); break; }
    case 'weekshop': {
      const st = weekStart(ui.week); const items = [], names = new Set();
      for (let i = 0; i < 7; i++) { const d = new Date(st); d.setDate(d.getDate() + i);
        Object.values(S.plan[dkey(d)] || {}).forEach(v => { const e = planEntry(v), r = e && recipe(e.id); if (r) { names.add(r.title); lines(r).filter(x => !isHead(x)).forEach(x => items.push({p:parseLine(x), f:e.f, from:r.title})); } }); }
      if (!items.length) { toast('Plan ove sedmice je prazan'); break; }
      items.forEach(x => addToShop([x], x.from)); render(); toast(`Dodano u kupovinu: ${items.length}`); break; }
    case 'cat': ui.cat = id; render(); break;
    case 'dopen': {
      ui.dm = null; go('dmeal');
      try {
        const m = (cache['m:' + id] = cache['m:' + id] || (await getJSON(API + 'lookup.php?i=' + id)).meals[0]);
        const ing = []; for (let i = 1; i <= 20; i++) { const n = (m['strIngredient' + i] || '').trim(); if (n) ing.push(((m['strMeasure' + i] || '').trim() + ' ' + n).trim()); }
        ui.dm = {id:m.idMeal, title:m.strMeal, img:m.strMealThumb, cat:m.strCategory, area:m.strArea, ingredients:ing.join('\n'), steps:(m.strInstructions || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).join('\n')};
        if (ui.view === 'dmeal') render();
      } catch { toast('Ne mogu učitati recept'); ui.view = null; render(); }
      break; }
    case 'dsave': {
      const m = ui.dm; toast('Spremam…'); const im = await localize(m.img);
      S.recipes.unshift({...newDraft(), id:uid(), mid:m.id, title:m.title, img:im, ingredients:m.ingredients, steps:m.steps, src:'TheMealDB', tags:[m.cat]});
      save(); render(); toast('Spremljeno u tvoje recepte'); break; }
    case 'timer': startTimer(+t.dataset.min, t.dataset.l); break;
    case 'tx': ui.timers = ui.timers.filter(x => x.id !== id); drawTimers(); break;
    case 'wake': if (ui.wakeOn) { ui.wakeOn = false; try { ui.wake && ui.wake.release(); } catch {} ui.wake = null; } else { ui.wakeOn = true; await wakeReq(); if (!ui.wakeOn) toast('Ovo nije podržano na ovom telefonu'); } render(); break;
    case 'settings': settingsSheet(); break;
    case 'export': exportData(); break;
    case 'sysql': try { await navigator.clipboard.writeText(SY_SQL); toast('SQL kopiran'); } catch { prompt('Kopiraj SQL:', SY_SQL); } break;
    case 'syon': {
      const url = $('#sy-url').value.trim().replace(/\/+$/, ''), key = $('#sy-key').value.trim(), code = $('#sy-code').value.trim();
      if (!/^https:\/\/.+/.test(url) || !key || code.length < 16) { syStatus('Upiši URL (https://…), ključ i kod (min. 16 znakova)'); break; }
      SY = {url, key, code, dirty:true}; await DB.set('sync', SY); await syncNow(); if (syOn()) settingsSheet(); break; }
    case 'synow': syncNow(); break;
    case 'syoff': if (confirm('Isključiti sinhronizaciju? Podaci ostaju na ovom telefonu.')) { SY = {}; await DB.set('sync', SY); settingsSheet(); } break;
    case 'symine': closeModal(); try { await syPush(); toast('Spremljeno u oblak'); } catch { toast('Nije uspjelo'); } break;
    case 'sytheirs': closeModal(); try { const rem = await syPull(); S = normalize(rem.data); SY.last = rem.updated_at; SY.dirty = false; await DB.set('state', S); await DB.set('sync', SY); ui.view = null; render(true); toast('Uzeto iz oblaka'); } catch { toast('Nije uspjelo'); } break;
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'q') { ui.q = el.value; $('#rgrid').innerHTML = recipeGrid(); }
  else if (el.dataset.t && ui.tg) { ui.tg.pan[el.dataset.t] = el.value; refreshScale(false); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const id = e.target.id;
  if (id === 'shopform') { const v = $('#shopin').value.trim(); if (!v) return; addToShop([{p:parseLine(v), f:1}], ''); render(); $('#shopin').focus(); }
  if (id === 'imgform') { $('#imgres').innerHTML = '<div class="spin">Tražim…</div>'; runImgSearch($('#imgq').value); }
  if (id === 'linkform') {
    const u = $('#linkin').value.trim(); if (!/^https?:\/\//i.test(u)) { toast('Upiši cijeli link (https://…)'); return; }
    e.target.querySelector('button').textContent = 'Uvozim…';
    try { ui.draft = await importLink(u); closeModal(); go('edit'); toast('Provjeri i spremi'); }
    catch (err) { closeModal(); toast(err.message === 'norecipe' ? 'Na toj stranici nisam našao recept' : 'Ne mogu otvoriti taj link'); }
  }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'file' && e.target.files[0]) {
    readForm(); try { ui.draft.img = await resizeBlob(e.target.files[0]); render(); } catch { toast('Slika se ne može učitati'); }
  }
  if (e.target.id === 'impfile' && e.target.files[0]) {
    try {
      const o = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(o.recipes)) throw 0;
      if (!confirm(`Zamijeniti sve trenutne podatke kopijom (${o.recipes.length} recepata)?`)) return;
      S = normalize(o); await flush(); closeModal(); ui.view = null; render(true); toast('Kopija vraćena');
    } catch { toast('Ovo nije ispravna kopija'); }
  }
});

/* ---------- start ---------- */
(async function boot() {
  let s = null;
  try { s = await DB.get('state'); } catch {}
  if (!s) { try { const o = JSON.parse(localStorage.getItem('rcp') || 'null'); if (o) { s = o; } } catch {} }
  S = normalize(s);
  try { SY = (await DB.get('sync')) || {}; } catch {}
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
  render();
  syncNow();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
