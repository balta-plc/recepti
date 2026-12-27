/* Pregled pristupačnosti: kontrast teksta, veličina dodirnih meta, nazivi dugmadi i polja, širina ekrana. */
async function audit() {
  const out = [], rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
  const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const bgOf = el => { const st = []; for (; el; el = el.parentElement) { const s = getComputedStyle(el); if (s.backgroundImage !== 'none' && /url/.test(s.backgroundImage)) return null; const g = s.backgroundImage.match(/rgba?\([^)]+\)/g), c = g ? rgb(g[g.length - 1]) : rgb(s.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] === 1) break; } }
    let b = rgb(getComputedStyle(document.documentElement).backgroundColor); while (st.length) b = mix(st.pop(), b); return b; };
  const check = where => {
    const root = !$('#modal').hidden ? $('#modal') : !$('#drawer').hidden ? $('#drawer') : document.body, seen = new Set(), add = (t, el, x) => { const k = t + '|' + (el.className || el.tagName) + '|' + x; if (!seen.has(k)) { seen.add(k); out.push(`${where}: ${t} „${(el.textContent || el.id).trim().slice(0, 28)}“ .${el.className} ${x}`); } };
    if (document.documentElement.scrollWidth > innerWidth) out.push(where + ': širi se izvan ekrana ' + document.documentElement.scrollWidth);
    root.querySelectorAll('*').forEach(el => {
      if (!el.getClientRects().length || el.closest('[aria-hidden=true],[inert]')) return; const s = getComputedStyle(el), r = el.getBoundingClientRect();
      if ([...el.childNodes].some(n => n.nodeType === 3 && /[\p{L}\d]/u.test(n.data)) && !el.closest(':disabled')) { const b = bgOf(el); if (b) { const f = mix(rgb(s.color), b), a = lum(f), c = lum(b), q = (Math.max(a, c) + .05) / (Math.min(a, c) + .05), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700); if (q < (big ? 3 : 4.5)) add('kontrast', el, q.toFixed(2)); } if (parseFloat(s.fontSize) < 11.4) add('sitno', el, s.fontSize); }
      if (/^(BUTTON|A)$/.test(el.tagName)) { if (!(el.textContent.trim() || el.getAttribute('aria-label'))) add('bez naziva', el, ''); if ((r.width < 43.5 || r.height < 43.5) && !el.closest('.chips a')) add('malo dugme', el, Math.round(r.width) + '×' + Math.round(r.height)); }
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== 'file' && !el.labels?.length && !el.getAttribute('aria-label')) add('polje bez naziva', el, el.id);
    });
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const th of ['light', 'dark']) {
    S.prefs.theme = th;
    for (const t of TABS) { ui.tab = t; ui.view = null; render(true); if (t === 'discover') await wait(300); check(th + ' ' + t); }
    ui.tab = 'recipes'; go('recipe', 'r2'); check(th + ' recept'); ui.view = 'cookmode'; ui.step = 0; render(); check(th + ' kuhanje'); ui.draft = fullRecipe(recipe('r2')); go('edit'); check(th + ' uredi');
    ui.tab = 'discover'; ui.view = null; for (const c of ['SVIJET', 'NOVO']) { ui.cat = c; render(true); await wait(120); check(th + ' ' + c); } ui.dm = svDm(3); go('dmeal'); check(th + ' svjetski recept'); ui.dm = null; ui.cat = 'POP';
    ui.tab = 'stock'; go('cook'); check(th + ' skuhati'); ui.view = null; render();
    const sheets = {postavke:settingsSheet, kopije:snapSheet, glas:voiceSheet, unos:() => pickSheet(dkey(new Date()), 'l'), slot:() => slotSheet(Object.keys(S.plan)[0], 'l'), predlosci:tplSheet, nasumicno:randSheet, skuhano:() => cookedSheet(recipe('r2')), pitanje:() => { ask('Naslov', 'Tekst', {input:'Polje', ok:'Da'}); }, sukob:syConflict, qr:qrSheet, slika:() => imgPicker('soup'), zalijepi:ACT.pastask, racun:ACT.receipt, artikli:() => receiptSheet('EUR\nMLEKO 1L 1,09 A\nKRUH 500g 1,79 A\nSKUPAJ 2,88'), pecenje:ACT.oven, podijeli:() => ACT.rshare('r2'), sutra:ACT.ahead, novi:() => { ui.tab = 'recipes'; render(); $('[data-a=addmenu]').click(); }};
    for (const k in sheets) { await sheets[k](); await wait(30); check(th + ' ' + k); closeModal(); }
    for (const q of ['sadd', 'sedit']) { const b = $(`[data-a=${q}]`); if (b) { b.click(); await wait(30); check(th + ' ' + q); closeModal(); } }
    openDrawer(); await wait(260); check(th + ' meni'); closeDrawer(); await wait(260);
  }
  delete S.prefs.theme; ui.tab = 'recipes'; ui.view = null; render(true); return out;
}
