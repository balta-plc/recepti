/* Automatski testovi. Otvori test/index.html u pregledniku. */
async function runTests() {
  const R = [], J = x => JSON.parse(JSON.stringify(x)), wait = ms => new Promise(r => setTimeout(r, ms));
  const eq = (n, a, b) => { const x = canon(a), y = canon(b); R.push({n, ok:x === y, x:`dobijeno ${x}\n   očekivano ${y}`}); };
  const T = async (n, fn) => { try { await fn(); } catch (e) { R.push({n, ok:false, x:String(e && e.stack || e)}); } };
  const click = q => { const b = typeof q === 'string' ? $(q) : q; if (!b) throw new Error('nema ' + q); b.click(); return wait(30); };
  await seed(12);

  await T('količine', () => {
    const p = x => { const o = parseLine(x); return [o.qty, o.unit, o.name]; };
    [['3 češnja bijelog luka', [3, 'češanj', 'bijelog luka']], ['1/2 žličice soli', [.5, 'žličica', 'soli']], ['1½ kg krompira', [1.5, 'kg', 'krompira']], ['2 paketa', [2, '', 'paketa']], ['malo soli', [null, '', 'malo soli']], ['1 1/2 cups flour', [1.5, 'šalica', 'flour']], ['1,5 l mlijeka', [1.5, 'l', 'mlijeka']], ['10 jaja', [10, '', 'jaja']]].forEach(([a, b]) => eq('čita: ' + a, p(a), b));
    [['2 žlice ulja', 2.5, '5 žlica ulja'], ['1 češanj bijelog luka', 2, '2 češnja bijelog luka'], ['500 g brašna', 3, '1½ kg brašna'], ['1 čaša jogurta', 5, '5 čaša jogurta'], ['3 jaja', 2, '6 jaja'], ['2–3 žlice ulja', 1, '2–3 žlice ulja']].forEach(([a, f, b]) => eq(`porcije: ${a} ×${f}`, lineText(parseLine(a), f), b));
    eq('kalup 24 → 26 cm', Math.round(factor({mode:'pan', pan:{shape:'round', d:24}}) * 100), (ui.tg = null, 100)); ui.tg = {n:0, pan:{shape:'round', d:26}}; eq('kalup skalira po površini', Math.round(factor({mode:'pan', pan:{shape:'round', d:24}}) * 100), 117); ui.tg = null;
  });
  await T('vrijeme', () => [['Peci 35–40 minuta', 40], ['Kuhaj 1 sat i 30 minuta', 90], ['Ostavi pola sata', 30], ['Kuhaj oko sat vremena', 60], ['Peci 1,5 h', 90], ['10-ak minuta', 10], ['Ostavi preko noći', 0], ['2 i po sata', 150], ['Zagrij na 200 °C', 0], ['Bake for 25 mins', 25]].forEach(([a, b]) => eq('tajmer: ' + a, stepMin(a), b)));
  await T('lista', () => { eq('lista odjednom', splitItems('mlijeko, jaja, 1,5 kg brašna\n• 2 l soka\n- kruh'), ['mlijeko', 'jaja', '1,5 kg brašna', '2 l soka', 'kruh']); });
  await T('vrste', () => Object.entries({'džem od marelice':'spreads', 'slatko od višnje':'spreads', 'suhe šljive':'nuts', 'umak od rajčice':'canned', 'čoko bananice':'sweets', limuntus:'home', 'peanut butter':'spreads', macadamia:'nuts', linolada:'spreads', mlinci:'pasta', palenta:'pasta', 'salća':'canned', granole:'pasta', datule:'nuts', krompir:'produce', 'pileća prsa':'meat', 'toaletni papir':'home', sladoled:'frozen', kajmak:'dairy', 'mlijeko':'dairy', somun:'bakery', 'šampon':'hygiene', kafa:'coffee'}).forEach(([a, b]) => eq('vrsta: ' + a, aisleOf(a), b)));
  await T('poklapanje', () => { [['Krumpir', '500 g krompira', true], ['Kokosovo mlijeko', 'mlijeko', false], ['Luk', 'crveni luk', true], ['Jaja', '2 žumanjka', true]].forEach(([a, b, c]) => eq(`${a} pokriva ${b}`, covers(a, parseLine(b).name), c)); });
  await T('spajanje na listi', () => { const l = []; addToShop([{p:parseLine('500 g gotovih jufki (tankih kora)'), f:1}, {p:parseLine('0,5 kg gotovih jufki'), f:1}], 'A', l); eq('ista namirnica se zbraja', l.map(shopText).length, 1); eq('zbir', l[0].qty, 1000); });

  await T('ekrani', async () => {
    for (const t of TABS) { await click(`#tabs [data-id=${t}]`); eq('ekran ' + t, !!$('#main h1'), true); }
    ui.tab = 'recipes'; ui.view = null; render(true); $('#q').value = 'cevapi'; $('#q').dispatchEvent(new Event('input', {bubbles:true})); eq('pretraga bez kvačica', /Ćevapi/.test($('#rgrid').textContent), true); ui.q = ''; render();
    go('recipe', 'r1'); const n = recipe('r1').ingredients; await click('[data-a=edit]'); $('#f-title').value = 'Izmijenjeno'; await click('[data-a=save]'); eq('uređivanje', [recipe('r1').title, recipe('r1').ingredients === n], ['Izmijenjeno', true]);
    await click('[data-a=edit]'); $('#f-title').value = 'Neću'; await click('[data-a=cancel]'); eq('pita prije odbacivanja', $('#modal').hidden, false); await click('[data-a=askok]'); eq('odbačeno', recipe('r1').title, 'Izmijenjeno');
    await click('[data-a=edit]'); $('#f-title').value = 'Nacrt'; saveDraft(); await wait(80); draftOffer(await DB.get('draft')); eq('nudi nespremljeni recept', /Nastaviti/.test($('#modal').textContent), true); await click('[data-a=draftok]'); eq('nacrt vraćen', $('#f-title').value, 'Nacrt'); await click('[data-a=cancel]'); await click('[data-a=askok]');
    const before = S.recipes.length; go('recipe', 'r2'); $('[data-a=del]').click(); await wait(30); await click('[data-a=askok]'); eq('brisanje recepta', S.recipes.length, before - 1); await click('.tu'); eq('vraćanje obrisanog', [S.recipes.length, !!recipe('r2')], [before, true]);
  });
  await T('kupovina', async () => {
    ui.tab = 'shop'; ui.view = null; render(true); const n = S.shop.length; $('#shopin').value = 'so, 2 kg jabuka'; $('#shopform').requestSubmit(); await wait(30); eq('dodavanje više stvari', S.shop.length, n + 2);
    const i = S.shop.find(x => /jabuk/.test(x.name)); await click(`[data-a=cyc][data-id="${i.id}"]`); $('#ie-name').value = '3 kg jabuka'; $('#ieform').requestSubmit(); await wait(30); eq('uređivanje stavke', shopText(S.shop.find(x => x.id === i.id)), '3 kg jabuka');
    await click(`[data-a=tshop][data-id="${i.id}"]`); const s = S.stock.length; await click(`[data-a=one2stock][data-id="${i.id}"]`); eq('kupljeno ide u zalihe', S.stock.length, s + 1);
    await click('[data-a=cleardone]'); const m = S.shop.length; await click('.tu'); eq('vraćanje obrisanih', S.shop.length > m, true);
  });
  await T('plan', async () => {
    const k = dkey(new Date()); S.plan = {[k]:{l:{id:'r1', f:2}}}; ui.week = 0; ui.tab = 'plan'; ui.view = null; render(true); S.shop = []; await click('[data-a=weekshop]'); const c = document.querySelectorAll('.wsc').length; eq('pregled kupovine', c > 0, true); await click('[data-a=wsok]'); eq('dodano iz plana', S.shop.length > 0 && S.shop.length <= c, true);
    await click(`[data-a=slot][data-k="${k}"][data-s=l]`); eq('obrok u planu', !!$('[data-a=slopen]'), true); await click('.sheet [data-a=unslot]'); eq('uklonjeno iz plana', S.plan[k].l, undefined); await click('.tu'); eq('vraćeno u plan', S.plan[k].l.id, 'r1');
  });
  await T('kuhanje', async () => {
    ui.tab = 'recipes'; go('recipe', 'r1'); await click('[data-a=cm]'); eq('kuhanje korak po korak', /Korak 1 od/.test($('#main').textContent), true); for (let i = stepList(recipe('r1')).length; i > 1; i--) await click('.cmn .btn:last-child'); S.stock = [{id:'q', name:'Mljeveno meso', q:5000, u:'g', aisle:'meat', exp:''}]; await click('[data-a=cooked]'); if ($('.usec')) { await click('[data-a=useok]'); eq('skida iz zaliha', S.stock[0].q < 5000, true); await click('.tu'); eq('vraća zalihe', S.stock[0].q, 5000); } else eq('ponudi zalihe', false, true);
    startTimer(5, 'x'); eq('tajmer preživi zatvaranje', JSON.parse(localStorage.getItem('tmr')).length > 0, true); ui.timers = []; timersSave(); drawTimers();
  });
  await T('glas', () => {
    S.stock = [['Mlijeko', 2000, 'ml', 'dairy'], ['Shake cheesecake', 1, '', 'sweets'], ['Krompir', 3000, 'g', 'produce'], ['Keks', 3, 'paket', 'sweets']].map(([name, q, u, aisle], i) => ({id:'g' + i, name, q, u, aisle, exp:''}));
    const a = t => { const o = voiceDo(t); return o.map(x => (x.ask || []).map(id => (S.stock.find(i => i.id === id) || {}).name)).flat(); };
    [['izbriši mlijeko', 'Mlijeko'], ['potrošila sam krumpir', 'Krompir'], ['izbriši šejk čizkejk', 'Shake cheesecake'], ['makni kompir', 'Krompir'], ['pobriši mleko', 'Mlijeko'], ['izbriši šejk', 'Shake cheesecake'], ['izbriši čokoladu', undefined], ['izbriši sapun', undefined]].forEach(([t, n]) => eq('glas: ' + t, a(t)[0], n));
  });
  await T('kopije', async () => {
    const n = S.recipes.length; await snapshot('test'); S.recipes = []; const l = await DB.get('snaps'); S = normalize(await DB.get(l[0].k)); eq('kopija vraća recepte', S.recipes.length, n); for (let i = 0; i < 6; i++) await snapshot('t' + i); eq('čuva najviše 5 kopija', (await DB.get('snaps')).length, 5);
    ui.ready = false; const keep = S; S = normalize({}); save(); await flush(); await wait(180); ui.ready = true; eq('prazno ne prepiše podatke', (await DB.get('state')).recipes.length > 0, true); S = keep;
    eq('oštećena kopija', normalize({recipes:[null, {id:'x'}, 5], stock:[{id:1}], shop:'ne'}).recipes.length, 1);
  });
  await T('sinhronizacija', async () => {
    const real = window.fetch, keepS = S; let row = null, hook = null, no = 0;
    window.fetch = async (u, o = {}) => { if (!String(u).startsWith('https://fake')) return real(u, o); if (!o.method) return new Response(JSON.stringify(row ? [row] : [])); const b = JSON.parse(o.body); if (hook) { const h = hook; hook = null; h(); }
      if (o.method === 'PATCH') { if (Date.parse(new URL(u).searchParams.get('updated_at').slice(3)) !== Date.parse(row.updated_at)) { no++; return new Response('[]'); } row = b; return new Response(JSON.stringify([{updated_at:b.updated_at}])); } row = b; return new Response(null, {status:201}); };
    const other = f => { row = J(row); f(row.data); row.updated_at = new Date(Date.now() + 20 + Math.random() * 50).toISOString(); }, item = (id, name) => ({id, name, qty:null, unit:'', aisle:'other', done:false, from:[]}), sync = async () => { await flush(); clearTimeout(syT); await syncNow(); clearTimeout(syT); };
    try {
      S = normalize({recipes:[{id:'a', title:'A'}, {id:'b', title:'B'}], stock:[{id:'x', name:'Mlijeko', aisle:'dairy'}]}); SY = {url:'https://fake', key:'k', code:'c'.repeat(20), dirty:true}; await DB.del('syncbase'); await sync();
      other(d => { d.shop.push(item('s1', 'kruh')); d.recipes = d.recipes.filter(r => r.id !== 'b'); }); S.recipes[0].title = 'A2'; S.stock = []; S.shop.push(item('s2', 'jaja')); save(); await sync();
      eq('dva telefona: spojeno', [S.recipes.map(r => r.title), S.shop.map(i => i.name).sort(), S.stock.length], [['A2'], ['jaja', 'kruh'], 0]); eq('oblak ima isto', row.data.shop.length, 2);
      S.recipes[0].note = 'moja'; save(); hook = () => other(d => d.shop.push(item('s3', 'sol'))); await sync(); eq('upis u isto vrijeme ne briše tuđe', [no, row.data.recipes[0].note, row.data.shop.length], [1, 'moja', 3]);
      S.recipes[0].note = '1'; save(); hook = () => { S.recipes[0].note = '2'; save(); }; await sync(); eq('izmjena tokom slanja ostaje označena', SY.dirty, true); await sync(); eq('i ode u sljedećem krugu', row.data.recipes[0].note, '2');
      await DB.del('syncbase'); other(d => d.shop.push(item('s4', 'papar'))); S.shop.push(item('s5', 'riža')); save(); await sync(); eq('prvo povezivanje pita', !!$('[data-a=symerge]'), true); await click('[data-a=symerge]'); await wait(200); eq('spajanje zadržava oba', row.data.shop.length, 5);
    } finally { window.fetch = real; SY = {}; await DB.set('sync', SY); await DB.del('syncbase'); S = keepS; save(); await flush(); closeModal(); }
  });
  await T('mjere u grame', () => {
    [['1 cup all-purpose flour', '125 g all-purpose flour'], ['½ cup unsalted butter, melted', '115 g unsalted butter, melted'], ['1 cup whole milk', '240 ml whole milk'], ['1 cup + 2 tbsp granulated sugar', '225 g granulated sugar'], ['113 g / ½ cup butter', '113 g butter'], ['1 1/2 cups (188g) flour', '190 g flour'], ['8 oz cream cheese', '225 g cream cheese'], ['1 stick butter', '115 g butter'], ['2 žlice ulja', '2 žlice ulja'], ['500 g brašna', '500 g brašna'], ['250 g (2 cups) flour', '250 g flour']].forEach(([a, b]) => eq('mjera ' + a, metricLine(a), b));
    [['2 large eggs, at room temperature', '2 jaja (sobne temperature)'], ['3 cloves garlic, minced', '3 češnja bijelog luka (sitno sjeckano)'], ['1 cup powdered sugar', '120 g šećera u prahu'], ['salt and pepper to taste', 'so i papar (po ukusu)'], ['100 g mature cheddar cheese grated', '100 g cheddar sira (rendano)'], ['1 xyz thing', null]].forEach(([a, b]) => eq('prevod ' + a, bsLine(a), b));
    eq('°F i inči', metricText('Bake at 350°F (177°C) in a 9x13 inch pan'), 'Bake at 177 °C in a 23×33 cm pan'); [['pound to ½-inch thick', 'pound to 1,5 cm thick'], ['cut into 1/2-inch cubes', 'cut into 1,5 cm cubes'], ['a 1 1/2 inch layer', 'a 4 cm layer'], ['3- or 4-inch rounds', '8–10 cm rounds'], ['a 9-inch pan', 'a 23 cm pan'], ['8 x 8-inch dish', '20×20 cm dish'], ['9-inch by 13-inch pan', '23×33 cm pan'], ['Add 1/2 cup milk and stir', 'Add 120 ml milk and stir'], ['Add 1 cup of the flour mixture', 'Add 1 cup of the flour mixture'], ['peci 30 min na 200 °C', 'peci 30 min na 200 °C']].forEach(([a, b]) => { eq('korak ' + a, metricText(a), b); eq('drugi put isto ' + a, metricText(b), b); });
  });
  await T('pametne porcije', () => { eq('so ×4', lineText(parseLine('1 žličica soli'), 4), '3 žličice soli'); eq('brašno ×4', lineText(parseLine('500 g brašna'), 4), '2 kg brašna'); eq('paprika povrće ×4', lineText(parseLine('1 paprika'), 4), '4 paprika'); eq('jednako kao u kupovini', toBase(parseLine('10 g svježeg kvasca'), 2).q < 20, true); });
  await T('zalijepljen recept', () => {
    const a = textDraft('Pita od jabuka 🍎\n1 kg jabuka\n150 g šećera\n500 g kora za pitu\nJabuke narendati i dodati šećer.\nPeći 40 min na 200 stepeni.'); eq('Viber', [a.title, a.ingredients.split('\n').length, a.steps.split('\n').length, a.time], ['Pita od jabuka', 3, 2, '40']);
    const b = textDraft('Musaka za 6 osoba\nSastojci:\n1 kg krompira\n500 g mljevenog mesa\nPriprema:\n1. Krompir oguliti i narezati.\n2. Slagati i peći 50 min.'); eq('s naslovima', [b.servings, b.ingredients, b.steps], ['6', '1 kg krompira\n500 g mljevenog mesa', 'Krompir oguliti i narezati.\nSlagati i peći 50 min.']);
    const c = textDraft('Gibanica: 500 g kora, 4 jaja, 500 g sira, 2 dl ulja. Umutiti jaja, dodati sir i ulje. Peći 45 min na 200.'); eq('u jednom redu', [c.title, c.ingredients.split('\n').length, c.steps.split('\n').length], ['Gibanica', 4, 2]);
    eq('obična poruka nije recept', textDraft('Hej, kupi 2 mlijeka i 1 kruh.\nDolazim u 5.\nVidimo se!'), null);
  });
  await T('račun', async () => {
    const rc = 'LIDL d.o.o.\nEUR\nMLEKO 3,5% 1L 1,09 A\nKRUH POLNOZRNATI 500g 1,79 A\nBANANE 0,99 A\n1,2 kg x 0,99 EUR/kg\nFILE LOSOSA 200g 5,99 A\nFILE LOSOSA 200g 5,99 A\nTOALETNI PAPIR 2,99 B\nLidl Plus popust -0,50\nSKUPAJ 18,84\nVISA 18,84'; eq('artikli', receiptItems(rc).map(x => `${x.k} ${x.n} ${x.w}`), ['1 MLEKO 1 l', '1 KRUH POLNOZRNATI 500 g', '1 BANANE ', '2 FILE LOSOSA 200 g', '1 TOALETNI PAPIR ']);
    const keep = J(S.stock), kc = J(S.codes); receiptSheet(rc); eq('papir nije označen', [...document.querySelectorAll('.rcc')].map(c => c.checked), [true, true, true, true, false]); document.querySelectorAll('.rcn')[1].value = 'Integralni kruh'; await click('[data-a=rcok]'); eq('u zalihama', S.stock.some(i => i.name === 'Integralni kruh' && i.q === 500), true); eq('zbir komada', (S.stock.find(i => i.name === 'File lososa') || {}).q, 400);
    receiptSheet(rc); eq('pamti ispravku', document.querySelectorAll('.rcn')[1].value, 'Integralni kruh'); closeModal(); S.stock = keep; S.codes = kc; save();
  });
  await T('link recepta', async () => { const r = {...newDraft(), title:'Čvrsti „test“ <b>', ingredients:'1 kg krompira\n2 jaja', steps:'Jedan\nDva', tags:['Slatko'], mode:'pan', pan:{shape:'round', d:26, l:30, w:20}}, l = await shareLink(r), d = await readShared('Pogledaj ' + l + ' super'); eq('isto nakon slanja', [d.title, d.ingredients, d.steps, d.tags, d.mode, d.pan.d], [r.title, r.ingredients, r.steps, r.tags, 'pan', 26]); eq('novi id', d.id !== r.id, true); let bad = 0; try { await readShared('#recept=zAAAA'); } catch { bad = 1; } eq('pokvaren link', bad, 1);
    const n = S.recipes.length; shareIn(l); await wait(120); eq('pita prije spremanja', !!$('[data-a=shrsave]'), true); await click('[data-a=shrsave]'); await wait(120); eq('spremljen', S.recipes.length, n + 1); S.recipes.shift(); ui.view = null; save(); });
  await T('dan ranije i otvoreno', async () => {
    eq('preko noći', !!aheadStep({steps:'Ostavi u frižideru preko noći.'}), true); eq('hlađenje 6 h', !!aheadStep({steps:'Ohladi u frižideru 6 sati.'}), true); eq('kuhanje 5 h nije', !!aheadStep({steps:'Kuhaj na laganoj vatri 5 sati.'}), false);
    const d = new Date(), k = (d.setDate(d.getDate() + 1), dkey(d)), old = S.plan[k], r = S.recipes[0], st = r.steps; r.steps = 'Ostavi u frižideru preko noći.'; S.plan[k] = {l:{id:r.id, f:1}}; ui.tab = 'recipes'; ui.view = null; render(); eq('podsjetnik', !!$('[data-a=ahead]'), true); await click('[data-a=ahead]'); eq('korak u prozoru', /preko noći/.test($('#modal').textContent), true); closeModal(); r.steps = st; if (old) S.plan[k] = old; else delete S.plan[k];
    S.stock.push({id:'op', name:'Mlijeko', q:1000, u:'ml', exp:addDays(60), aisle:'dairy'}); await ACT.openit('op'); const it = S.stock.find(x => x.id === 'op'); eq('dani nakon otvaranja', ['Mlijeko', 'Gauda sir', 'Jabučno sirće', 'Sirup od malina', 'Brašno', 'Mljeveno meso', 'Pileća prsa', 'Parmezan', 'Kisela pavlaka', 'Riža'].map(openDays), [4, 21, 0, 0, 0, 2, 2, 21, 5, 0]); eq('rok nakon otvaranja', [it.exp, !!it.op], [addDays(4), true]); await ACT.unopen('op'); eq('poništeno', [it.exp, !!it.op], [addDays(60), false]); S.stock = S.stock.filter(x => x.id !== 'op'); save(); closeModal();
  });
  await T('svjetska kuhinja', async () => {
    eq('svi recepti potpuni', SVIJET.filter(x => !x.t || !x.i || !x.k || !SV_CAT[x.c] || x.i.split('\n').length < 2).map(x => x.s), []); eq('bez svinjetine', SVIJET.filter(x => /svinj|slanin|šunk|pancet|kulen|prosciutto|chorizo/i.test(x.i)).map(x => x.s), []);
    ui.tab = 'discover'; ui.view = null; ui.cat = 'SVIJET'; render(true); await wait(60); eq('kartice', document.querySelectorAll('[data-a=svopen]').length > 200, true); await click('[data-a=svsub][data-id=dessert]'); eq('slatko', document.querySelectorAll('[data-a=svopen]').length, svList('dessert').length); await click('[data-a=svopen]'); eq('otvara recept', ui.view === 'dmeal' && document.querySelectorAll('.step').length > 1, true); eq('navodi izvor', /UniTools/.test($('.cred').textContent), true); goBack(); ui.cat = 'NOVO'; ui.nvsub = 'trend'; render(); await wait(60); eq('u trendu', document.querySelectorAll('[data-a=nvtrend]').length, TREND.length); ui.cat = 'POP'; ui.tab = 'recipes'; render(true);
    eq('naslov nije spisak', ['25 Best Cookies', 'Easy Dinner Ideas', 'Chocolate Cake'].filter(t => LIST_RE.test(t)).length, 2); ACT.oven(); $('#ovq').value = 'losos'; $('#ovq').dispatchEvent(new Event('input', {bubbles:true})); eq('tabela pečenja', document.querySelectorAll('.ov1').length, 2); closeModal();
  });
  await T('sigurnost', async () => {
    window.HACK = 0; const x = `"><img src=x onerror="window.HACK=1">'); --a:url('`; S.recipes.unshift({...newDraft(), id:'z', title:x, ingredients:x, steps:x, img:'https://a.b/' + x, src:x, url:'javascript:HACK=1', tags:[x], note:x}); S.shop.push({id:'z', name:x, qty:null, unit:'', aisle:'other', done:false, from:[x]}); S.stock.push({id:'z', name:x, q:null, u:'', aisle:'other', exp:''});
    for (const t of TABS) { ui.tab = t; ui.view = null; render(); } go('recipe', 'z'); ui.view = 'cookmode'; ui.step = 0; render(); pickSheet(dkey(new Date()), 'l'); closeModal(); await wait(150); eq('tuđi tekst se ne izvršava', [window.HACK, !!document.querySelector('#main img[src=x], a[href^=javascript]')], [0, false]);
    ['recipes', 'shop', 'stock'].forEach(k => { S[k] = S[k].filter(i => i.id !== 'z'); });
  });
  await T('verzija', async () => { eq('isti broj u app.js i sw.js', +(await (await fetch('sw.js', {cache:'no-store'})).text()).match(/recepti-v(\d+)/)[1], APP_V); const m = await (await fetch('manifest.json')).json(); eq('ikonice postoje', (await Promise.all(m.icons.map(i => fetch(i.src)))).every(r => r.ok), true); });
  eq('bez grešaka u pozadini', logGet().filter(x => Date.now() - Date.parse(x.slice(0, 16) + 'Z') < 12e4), []);
  await seed(12); return R;
}
