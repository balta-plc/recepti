'use strict';
/* Dodaci: svjetska kuhinja, novo u svijetu, šolje u grame, uvoz teksta i računa, recept kao link/QR, tabela pečenja.
   Učitava se prije app.js; pomoćne funkcije ($, esc, modal, parseLine…) dolaze iz app.js i koriste se tek kad se nešto dodirne. */
const ACT = {}; // radnje na dodir, app.js ih zove po nazivu iz data-a

/* ---------- šolje, unce i štapići maslaca u grame ---------- */
const CUP_G = [ // grama u jednoj američkoj šolji (240 ml); prvi pogodak vrijedi, 0 = tečnost, ostaje u ml
  [/pepper jelly|\b(jam|jelly|preserves|marmalade)\b/, 320], [/cream of (chicken|mushroom|coconut)/, 0], [/condensed milk/, 305], [/coconut (milk|water|cream)/, 0], [/(milk|powder)\w* powder|powdered milk|protein powder/, 120],
  [/powdered sugar|confectioner|icing sugar/, 120], [/brown sugar|coconut sugar|muscovado/, 213], [/sugar|sweetener|erythritol/, 200], [/\bsalt\b/, 280],
  [/almond (flour|meal)/, 96], [/coconut flour/, 112], [/cake flour/, 115], [/(rye|oat) flour/, 100], [/tapioca|potato starch|corn ?starch|arrowroot/, 120], [/cornmeal|polenta|semolina|masa/, 150], [/flour|bisquick|pancake mix/, 125],
  [/cocoa|cacao/, 85], [/matcha/, 90], [/(peanut|almond|cashew|cookie|nut|biscoff|sunflower|pistachio) ?(butter|spread|cream)|nutella|tahini|speculoos|hazelnut spread/, 255], [/oil|broth|stock|water|juice|wine|coffee|espresso|vinegar|buttermilk|half.and.half|beer|soda|\bmilk\b|soy sauce|vodka|rum\b/, 0],
  [/cream cheese|ricotta|mascarpone|cottage|labneh/, 235], [/sour cream|yogh?urt|cr[eè]me fra[iî]che|skyr/, 240], [/whipped topping|cool whip|whipped cream/, 75], [/\bcream\b/, 0], [/butter(?!nut)|shortening|ghee/, 227], [/mayo/, 220], [/honey|syrup|molasses|dulce de leche|caramel sauce/, 330],
  [/oats|oatmeal|granola/, 90], [/chocolate|chips|chunks|candy|m&m/, 170], [/parmesan|pecorino/, 100], [/feta|goat cheese|blue cheese|gorgonzola/, 140], [/cheese|mozzarella|cheddar|gruyere|monterey|provolone|gouda/, 113],
  [/coconut/, 85], [/(graham|cookie|biscuit|oreo|cracker|wafer).*(crumb)|crumbs?.*(graham|cookie|oreo|cracker)/, 100], [/panko/, 50], [/bread ?crumb/, 110], [/marshmallow/, 50], [/sprinkle/, 180], [/cereal|krispies|corn ?flakes|pretzel/, 30],
  [/cooked rice/, 160], [/rice noodle|noodle/, 100], [/rice(?! (vinegar|wine))/, 190], [/quinoa|couscous|bulgur|farro|barley/, 175], [/lentil/, 195], [/chickpea|garbanzo|beans?\b(?!.*(green|sprout))|corn\b|hominy/, 170], [/bean sprout/, 100], [/green bean/, 110], [/edamame|peas\b/, 145],
  [/walnut|pecan/, 110], [/almond|cashew|pistachio|hazelnut|macadamia|peanut|pine nut|\bnuts\b/, 130], [/(pumpkin|sunflower|sesame|chia|flax|hemp|poppy)\b.*seed|\bseeds\b|flaxseed/, 145],
  [/raisin|cranberr|currant|dates?\b|dried (fruit|apricot|cherr|fig)|sultana/, 140], [/strawberr/, 150], [/berr(y|ies)|cherr|grape\b|grapes/, 145], [/banana/, 225], [/puree|pumpkin|applesauce|mashed/, 240], [/apple|pineapple|mango|peach|pear\b|melon|kiwi|papaya/, 155], [/avocado/, 150], [/pomegranate/, 175],
  [/green onion|scallion|chive/, 60], [/spinach|kale|arugula|lettuce|romaine|salad mix|greens|chard/, 30], [/basil|parsley|cilantro|mint\b|dill\b|herbs/, 40], [/cabbage|slaw|broccoli|cauliflower|bok choy/, 85], [/sun.?dried tomato/, 55], [/salsa|marinara|pasta sauce|tomato sauce|enchilada sauce/, 250], [/tomato/, 180],
  [/zucchini|onion|shallot|leek|carrot|celery|pepper|mushroom|potato|squash|cucumber|eggplant|radish|beet|turnip|okra|olives|pickle|kimchi|artichoke/, 130], [/sauce|dressing|relish|hummus|pesto|guacamole/, 250],
  [/pasta|macaroni|penne|orzo|rotini|fusilli|shells|spaghetti/, 100], [/chicken|turkey|beef|meat|shrimp|salmon|tuna|tofu|crab/, 140], [/ice\b/, 140], [/croutons/, 40]
];
const cupG = n => { const t = String(n).toLowerCase(), h = CUP_G.find(([re]) => re.test(t)); return h ? h[1] : 0; };
const FRX = {'⅛':'1/8', '⅜':'3/8', '⅝':'5/8', '⅞':'7/8', '⅙':'1/6', '⅚':'5/6', '⅕':'1/5'};
const round5 = v => v >= 100 ? Math.round(v / 5) * 5 : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
function metricLine(raw) {
  let s = raw.replace(/^[\s▢☐□•·\-–*]+/, '').replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/⁄/g, '/').replace(/(\d?)\s*([⅛⅜⅝⅞⅙⅚⅕])/g, (_, a, b) => (a ? a + ' ' : '') + FRX[b])
    .replace(/^(\d+)\s*(?:and|&|\+)\s*(\d\/\d|[½¼¾⅓⅔])/i, '$1 $2').replace(/^(about|approx\.?|heaping|scant|generous)\s+(?=\d|[½¼¾⅓⅔])/i, '').replace(/^(?:an?|one)\s+(?=(cup|pound|ounce|stick|pinch|teaspoon|tablespoon|quart)\b)/i, '1 ').replace(/^([\d.,\s–-]+)(grams?|milliliters?|millilitres?|kilograms?)\b/i, (_, a, b) => a + (/^g/i.test(b) ? 'g' : /^k/i.test(b) ? 'kg' : 'ml')).replace(/\s+/g, ' ').trim();
  if (!s || /:$/.test(s)) return s;
  const back = s.match(/^([A-Za-z][^\d½¼¾⅓⅔(]{2,40}?)\s+((?:\d|[½¼¾⅓⅔])[\d\s\/.,½¼¾⅓⅔–-]*(?:cups?|g|kg|ml|l|oz|ounces?|tbsps?|tsps?|tablespoons?|teaspoons?|lbs?|pounds?)?\.?(?:\s*\([^)]*\))?)$/i); if (back && !/\b(serves|size|no|about|to|or|for)$/i.test(back[1])) s = `${back[2].trim()} ${back[1]}`; // „Eggs 5“, „Mascarpone 2 cups (500 g)“
  const US = '(?:cups?|sticks?|oz|ounces?|fl\\.? ?oz|lbs?|pounds?|tablespoons?|tbsps?|teaspoons?|tsps?|pints?|quarts?|inch(?:es)?)';
  let p = parseLine(s); if (p.qty == null) return s;
  let u = (p.uraw || '').toLowerCase(), n = p.name;
  if (!u) { const m = n.match(/^(sticks?|pints?|quarts?|gallons?|fluid ounces?|fl\.? ?oz\.?)\s+(?:of\s+)?(.+)$/i); if (m) { u = m[1].toLowerCase(); n = m[2]; } }
  const metric = /^(g|gr|kg|ml|dl|l|cl|dag)$/.test(u);
  if (metric) { // „113 g / ½ cup butter“, „250 g (2 cups) flour“
    n = n.replace(new RegExp(`^\\(\\s*[\\d½¼¾⅓⅔ .,/]+(?:fl )?${US}\\b\\.?\\s*(?=[a-z][^()]*$)`, 'i'), '').replace(new RegExp(`^\\/?\\s*[\\d½¼¾⅓⅔ .,/–-]+\\s*${US}\\b\\.?\\s*`, 'i'), '').replace(new RegExp(`\\s*\\((?:about |approx\\.? |~)?[^()]*\\d[^()]*\\b${US}\\b[^()]*\\)`, 'gi'), '').replace(new RegExp(`\\(\\s*(?:about )?[½¼¾⅓⅔]\\s*${US}\\b[^()]*\\)`, 'gi'), '');
    return [fmtM(p.qty) + (p.qty2 ? '–' + fmtM(p.qty2) : ''), p.uraw, n.trim()].join(' ');
  }
  const ou = {cup:1, cups:1}[u] ? 'cup' : /^stick/.test(u) ? 'stick' : /^(oz|ozs|ounces?)$/.test(u) ? 'oz' : /^(lbs?|pounds?)$/.test(u) ? 'lb' : /^pint/.test(u) ? 'pint' : /^quart/.test(u) ? 'quart' : /^gallon/.test(u) ? 'gal' : /^fl/.test(u) ? 'floz' : '';
  if (ou) {
    const gm = n.match(/\(?\s*(?:about |approx\.? |~|\/)?\s*(\d+(?:[.,]\d+)?)\s*(grams?|g|ml)(?:\/ml)?\b[^)(]*\)?/i);
    if (gm && +gm[1].replace(',', '.') > 0) { n = (n.slice(0, gm.index) + ' ' + n.slice(gm.index + gm[0].length)).replace(/\s+/g, ' ').replace(/^[\s;,)]+/, '').trim(); return `${round5(parseFloat(gm[1].replace(',', '.')))} ${/ml/i.test(gm[2]) ? 'ml' : 'g'} ${n}`; }
    let extra = 0; const ex = n.match(/^(?:\+|plus)\s*(\d+)\s*(tablespoons?|tbsps?|teaspoons?|tsps?)\s+(?:of\s+)?/i); if (ex) { extra = +ex[1] * (/^t(bsp|ablesp)/i.test(ex[2]) ? 1 / 16 : 1 / 48); n = n.slice(ex[0].length); }
    n = n.replace(/^(of|od)\s+/i, '');
    const cg = cupG(n), k = ou === 'cup' ? [cg || 240, cg ? 'g' : 'ml'] : ou === 'stick' ? [113, 'g'] : ou === 'oz' ? [28.35, 'g'] : ou === 'lb' ? [453.6, 'g'] : ou === 'pint' ? [cg ? cg * 2 : 480, cg ? 'g' : 'ml'] : ou === 'quart' ? [960, 'ml'] : ou === 'gal' ? [3800, 'ml'] : [30, 'ml'];
    const v = q => String(round5((q + extra) * k[0])).replace('.', ',');
    return `${p.qty2 ? v(p.qty) + '–' + v(p.qty2) : v(p.qty)} ${k[1]} ${n}`;
  }
  // mjera u nazivu: „1 (14 oz) can tomatoes“, „1 14-ounce can“
  const m2 = s.replace(/(\d+(?:\.\d+)?)[\s-]?(?:ounces?|oz)\b\.?/gi, (_, x) => round5(x * 28.35) + ' g').replace(/(\d+(?:\.\d+)?)[\s-]?(?:pounds?|lbs?)\b\.?/gi, (_, x) => round5(x * 453.6) + ' g').replace(/(\d+(?:\.\d+)?)[\s-]inch(es)?\b/gi, (_, x) => Math.round(x * 2.54) + ' cm');
  return m2;
}
const fmtM = q => String(Math.round(q * 100) / 100).replace('.', ',');

/* ---------- sastojci s engleskog, bez interneta ---------- */
let enMap = null;
const EN_NOTE = {melted:'otopljeno', softened:'omekšano', 'at room temperature':'sobne temperature', 'room temperature':'sobne temperature', chopped:'sjeckano', 'finely chopped':'sitno sjeckano', 'roughly chopped':'krupno sjeckano', minced:'sitno sjeckano', diced:'na kockice', 'finely diced':'na sitne kockice', cubed:'na kocke', sliced:'narezano', 'thinly sliced':'tanko narezano', grated:'rendano', 'freshly grated':'svježe rendano', 'finely grated':'sitno rendano', shredded:'rendano', 'freshly shredded':'svježe rendano', crushed:'zgnječeno', mashed:'zgnječeno', sifted:'prosijano', beaten:'umućeno', 'lightly beaten':'blago umućeno', cold:'hladno', warm:'mlako', cooled:'ohlađeno', drained:'ocijeđeno', 'rinsed and drained':'isprano i ocijeđeno', 'drained and rinsed':'isprano i ocijeđeno', toasted:'tostirano', optional:'po želji', divided:'podijeljeno', 'to taste':'po ukusu', 'for garnish':'za ukras', 'for serving':'za posluživanje', 'for topping':'za posipanje', 'plus more for serving':'i još za posluživanje', packed:'nabijeno', 'lightly packed':'', cooked:'kuhano', peeled:'oguljeno', 'peeled and chopped':'oguljeno i sjeckano', 'peeled and diced':'oguljeno, na kockice', 'peeled and minced':'oguljeno, sitno sjeckano', crumbled:'izmrvljeno', halved:'prepolovljeno', quartered:'na četvrtine', thawed:'odmrznuto', juiced:'iscijeđeno', 'cut into cubes':'na kocke', 'freshly ground':'svježe mljeveno', freshly:'svježe', fresh:'svježe', ground:'mljeveno', large:'', medium:'', small:'', ripe:'zrelo', boneless:'', skinless:'', 'boneless skinless':'bez kosti i kože', 'boneless, skinless':'bez kosti i kože', frozen:'smrznuto', dried:'suho', uncooked:'nekuhano', unsalted:'', 'low sodium':'', 'low-sodium':'', organic:'', 'or more to taste':'ili više po ukusu', 'plus more to taste':'i još po ukusu', zested:'ribana korica'};
const EN_UNIT = [[/^cans?\b/i, 'konzerva konzerve konzervi'], [/^cloves?\b/i, 'češanj češnja češnjeva'], [/^slices?\b/i, 'kriška kriške kriški'], [/^(packages?|packs?|pkgs?|box|boxes|packets?|bags?)\b/i, 'paket paketa paketa'], [/^(pinch(es)?|dash(es)?)\b/i, 'prstohvat prstohvata prstohvata'], [/^bunch(es)?\b/i, 'veza veze veza'], [/^(handfuls?)\b/i, 'šaka šake šaka'], [/^jars?\b/i, 'tegla tegle tegli'], [/^sprigs?\b/i, 'grančica grančice grančica'], [/^(stalks?|ribs?)\b(?= *celery| of celery)/i, 'stabljika stabljike stabljika'], [/^heads?\b/i, 'glavica glavice glavica'], [/^leaves\b/i, 'list lista listova'], [/^(tablespoons?|tbsps?)\b/i, 'žlica žlice žlica'], [/^(teaspoons?|tsps?)\b/i, 'žličica žličice žličica']];
function enLook(n) {
  if (!enMap) { enMap = new Map(); EN_BS_T.split('\n').forEach(l => { const i = l.indexOf('='); if (i > 0) enMap.set(l.slice(0, i).toLowerCase(), l.slice(i + 1).split('/')); }); }
  const t = n.toLowerCase().replace(/[’']/g, "'").replace(/confectioners?'?s?'? sugar/, 'confectioners sugar').replace(/ñ/g, 'n').replace(/®|™/g, '').trim();
  for (const x of [t, t.replace(/ies$/, 'y'), t.replace(/oes$/, 'o'), t.replace(/s$/, ''), t.replace(/es$/, ''), t + 's', t.replace(/-/g, ' '), t.replace(/ /g, '-'), t.replace(/ cheese$/, ''), t.replace(/^(extra virgin|extra-virgin|pure|raw|plain|natural|creamy|good quality|quality|full fat|full-fat|low fat|nonfat|whole|canned|lean|firm|extra firm|sharp|english|persian|italian|kosher|dry|sweet|thick|neutral|light) /, ''), t.replace(/ (leaves|florets|powder|fillets?|cloves|noodles|pasta|sheets|wedges|slices)$/, '')]) if (enMap.has(x)) return enMap.get(x);
  return null;
}
/* naziv sakriven među opisima: „mature cheddar cheese grated“, „fine sea salt“ */
const EN_PRE = new Set('a an the of fine finely cold hot warm medium medium-sized large small extra jumbo roughly coarsely thinly freshly fresh chopped diced sliced minced grated shredded crushed cubed peeled pitted roasted toasted salted unsalted unsulphured unsulphered high quality good premium organic mature aged baby cooked leftover blanched bone-in skin-on boneless skinless lean thick thin light natural pure raw plain dry dried ripe firm soft crusty starchy rainbow whole heavy thickened packed heaping optional melted softened frozen thawed your favorite favourite store-bought homemade gel granulated regular neutral level mini assorted mixed colour rapidrise'.split(' '));
const EN_POST = /^(or|and\/or|such|about|around|for|i|check|optional|large|medium|small|plus|ensure|from|each|see|to|at|cut|cubed|grated|chopped|diced|sliced|minced|peeled|drained|rinsed|quartered|halved|melted|softened|trimmed|shredded|crushed|finely|roughly|thinly|freshly|separated|divided|room|stone|stems?|leaves|halves|pieces|chunks|cubes|e\.?g|like|if|as|with|without|the|head|plain|\d.*|in|on|until|white|scallions|cilantro|cheese|sticks|baking|bars?|well|very|lightly|toasted|cooled|beaten|packed|torn|washed|seeded|deseeded|stemmed)$/;
function enFind(n, notes) {
  const w = n.toLowerCase().replace(/[(),;*]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 14);
  for (let i = 0; i < w.length; i++) {
    for (let L = Math.min(5, w.length - i); L > 0; L--) { const h = enLook(w.slice(i, i + L).join(' ')), nx = w[i + L]; if (h && (!nx || EN_POST.test(nx))) { const rest = w.slice(0, i).concat(w.slice(i + L)).join(' '); for (const k of ['optional', 'melted', 'softened', 'chopped', 'diced', 'sliced', 'minced', 'grated', 'shredded', 'toasted', 'drained', 'cooked']) if (new RegExp('\\b' + k + '\\b').test(rest)) { notes.push(EN_NOTE[k]); if (notes.length > 1) break; } return h; } }
    if (!EN_PRE.has(w[i])) return null;
  }
  return null;
}
function bsLine(raw) { // vraća prevedeni red ili null ako naziv nije u rječniku
  const s = metricLine(raw); if (!s) return null; const sec = s.match(/^#*\s*(?:for (?:the )?)(.+?):?$/i); if (/:$/.test(s) || /^#/.test(s)) { const m = {dough:'tijesto', filling:'fil', topping:'preljev', frosting:'kremu', glaze:'glazuru', sauce:'umak', cake:'kolač', crust:'podlogu', marinade:'marinadu', salad:'salatu', dressing:'preljev', garnish:'ukras', serving:'posluživanje', chicken:'piletinu', ganache:'ganache', icing:'glazuru', crumble:'mrvice', streusel:'mrvice', cookies:'kekse', cupcakes:'cupcakes', buttercream:'krem od maslaca'}, w = (sec ? sec[1] : s.replace(/[#:]/g, '')).toLowerCase().trim(), h = m[w] || m[w.split(' ').at(-1)]; return h ? `Za ${h}:` : null; }
  const p = parseLine(s); let n = p.name, unit = p.uraw, notes = [], uf = null;
  if (/^(or|ili)\b/i.test(n)) return null; if (p.qty == null && /\bsalt (and|&) (freshly |ground |cracked |black )*pepper/i.test(n)) return 'so i papar' + (/taste/i.test(n) ? ' (po ukusu)' : '');
  const bl = s.match(/^(\d+)\s*\((\d+)\s*g\b[^)]*\)\s*(?:blocks?|packages?|packs?|pkgs?|bars?|tubs?|boxes|box|bags?)\s+(?:of )?(.+)$/i); if (bl) return bsLine(`${bl[1] * bl[2]} g ${bl[3]}`);
  n = n.replace(/\(([^()]*)\)/g, (_, x) => { const g = x.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/); if (g) notes.push(g[0]); else { const t = EN_NOTE[x.toLowerCase().trim()]; if (t) notes.push(t); } return ' '; }).replace(/\s+/g, ' ').replace(/\*+$/, '').trim();
  if (!unit || /^(tbsps?|tablespoons?|tsps?|teaspoons?|cloves?|pinch|tbs)$/i.test(unit)) {
    const t = unit || n, h = EN_UNIT.find(([re]) => re.test(t)); if (h) { uf = h[1].split(' '); if (!unit) n = n.replace(h[0], '').replace(/^\s*(of)?\s+/i, ''); unit = uf[0]; }
  } else if (unit === 'pk') unit = 'paket';
  if (p.qty == null) { const m = n.match(/^(pinch|dash|handful|few|bunch)\s+(?:of\s+)?(.+)$/i); if (m) { unit = {pinch:'prstohvat', dash:'prstohvat', handful:'šaka', few:'malo', bunch:'veza'}[m[1].toLowerCase()]; n = m[2]; } }
  const parts = n.split(/\s*[,;]\s*|\s+[–-]\s+/); let core = parts.shift();
  parts.forEach(x => { const t = EN_NOTE[x.toLowerCase().trim()]; if (t) notes.push(t); });
  core = core.replace(/\s+(to taste|for garnish|for serving|for topping|at room temperature)$/i, (_, x) => { notes.push(EN_NOTE[x.toLowerCase()]); return ''; });
  let hit = enLook(core), w = core.split(' ');
  for (let i = 0; !hit && i < 4 && w.length > 1; i++) { const two = w.slice(0, 2).join(' ').toLowerCase(), one = w[0].toLowerCase().replace(/,$/, ''); if (two in EN_NOTE && w.length > 2) { EN_NOTE[two] && notes.push(EN_NOTE[two]); w = w.slice(2); } else if (one in EN_NOTE) { EN_NOTE[one] && notes.push(EN_NOTE[one]); w = w.slice(1); } else break; hit = enLook(w.join(' ')); }
  if (!hit && p.qty == null && /\d/.test(n)) return null; // količina se ne smije izgubiti
  if (!hit) { hit = enFind(n, notes); if (!hit) return null; }
  const [nom, gs = nom, gp = ''] = hit, one = p.qty != null && !p.qty2 && Math.abs(p.qty - 1) < .01, egg = nom === 'jaje';
  const name = unit ? gp || gs : p.qty == null ? nom : one ? nom : egg ? (p.qty < 1 ? 'jajeta' : 'jaja') : p.qty < 1 ? gs : (p.qty2 || p.qty) < 5 ? gs : gp || gs;
  const q = p.qty == null ? '' : p.qty2 ? `${fmt(p.qty)}–${fmt(p.qty2)}` : /^(g|kg|ml|l|dl)$/.test(unit) ? fmtM(p.qty) : fmt(p.qty);
  return [q, unit ? (p.qty == null ? unit : unitForm(unit, p.qty2 || p.qty)) : '', name].filter(Boolean).join(' ') + (notes.length ? ` (${[...new Set(notes)].filter((x, i, a) => x && !a.some(y => y !== x && y.includes(x))).join(', ')})` : '');
}
const bsLines = t => String(t || '').split('\n').filter(x => x.trim()).map(x => bsLine(x) || metricLine(x)).join('\n');
/* temperatura i mjere u koracima */
const NUM = '(?:\\d+[ -](?:\\d\\/\\d|[½¼¾⅓⅔⅛])|\\d+[½¼¾⅓⅔⅛]|\\d\\/\\d|[½¼¾⅓⅔⅛]|\\d+(?:\\.\\d+)?)';
const numOf = x => x.replace(/[½¼¾⅓⅔⅛]/g, c => ' ' + {'½':.5, '¼':.25, '¾':.75, '⅓':1 / 3, '⅔':2 / 3, '⅛':.125}[c]).replace(/(\d)-(?=\d)/g, '$1 ').trim().split(/\s+/).reduce((n, y) => n + (y.includes('/') ? y.split('/')[0] / y.split('/')[1] : +y), 0);
const cmOf = x => { const v = numOf(x) * 2.54; return String(v < 6 ? Math.max(.5, Math.round(v * 2) / 2) : Math.round(v)).replace('.', ','); };
/* koraci: inči u cm, šolje u ml ili grame, °F u °C */
const metricText = t => String(t || '')
  .replace(/(\d+(?:\.\d+)?)(?:[\s-]*inch(?:es)?|″|")?\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)(?:[\s-]*inch(?:es)?\b|″|")/gi, (_, a, b) => `${Math.round(a * 2.54)}×${Math.round(b * 2.54)} cm`)
  .replace(new RegExp(`(${NUM})[\\s-]*(?:to|or|–|-)[\\s-]*(${NUM})[\\s-]*(?:inch(?:es)?\\b|″)`, 'gi'), (_, a, b) => `${cmOf(a)}–${cmOf(b)} cm`)
  .replace(new RegExp(`(^|[^\\dx×/.])(${NUM})[\\s-]*(?:inch(?:es)?\\b|″)(?!\\s*[x×])`, 'gi'), (_, p, a) => `${p}${cmOf(a)} cm`)
  .replace(new RegExp(`(^|[^\\d/.])(${NUM}) cups?(?: of)? (?:the )?([a-z-]+(?: [a-z-]+)?)`, 'gi'), (m, p, a, n) => { if (/mixture|batter|dough|measur|liners?|at a time/i.test(n)) return m; const r = metricLine(`${a} cup ${n}`); return /^[\d.,]+ (g|ml) /.test(r) ? p + r : m; })
  .replace(/(\d{2,3})\s*[°º]?\s*C\s*[\/(]\s*(?:fan [^\/)]*[\/)]\s*)?\d{3}\s*[°º]?\s*F\b\)?/g, '$1 °C').replace(/(\d{3})\s*(?:°|º|degrees?)?\s*F(?:ahrenheit)?\b(\s*[(\/]\s*(\d{2,3})\s*(?:°|º|degrees?)?\s*C\b\)?)?/g, (_, f, x, c) => (c ? c : Math.round((f - 32) * 5 / 9 / 5) * 5) + ' °C').replace(/(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?[\s-]*(?:inch(?:es)?\b|″|")/gi, (_, a, b) => Math.round(a * 2.54) + (b ? '×' + Math.round(b * 2.54) : '') + ' cm');

/* ---------- svjetska kuhinja: 223 gotova recepta ---------- */
const SV_CAT = {main:'Glavno jelo', dessert:'Slatko', snack:'Grickalica', soup:'Supa', bread:'Pecivo', breakfast:'Doručak', side:'Prilog', salad:'Salata', sauce:'Umak'};
const SV_SUB = [['all', 'Sve'], ['main', 'Glavna jela'], ['dessert', 'Slatko'], ['soup', 'Supe'], ['bread', 'Pecivo'], ['breakfast', 'Doručak'], ['snack', 'Grickalice'], ['side', 'Salate i prilozi']];
const svImg = (x, w = 500) => `https://images.weserv.nl/?url=theunitools.com/recipes/${x.s}.jpg&w=${w}&q=78&output=webp`; // umanjene slike: desetak puta manje podataka
const svIn = (x, sub) => sub === 'all' || x.c === sub || (sub === 'side' && /^(salad|sauce)$/.test(x.c));
const subChips = (l, on, act) => `<div class="scrollx subs">${l.map(([k, n]) => `<button class="chip ${on === k ? 'on' : ''}" data-a="${act}" data-id="${k}">${n}</button>`).join('')}</div>`;
/* kartice s odgođenim slikama: učita se samo ono što je blizu ekrana */
const lcard = (a, id, im, t, m) => `<button class="card" data-a="${a}" data-id="${esc(id)}"><div class="im" ${im ? `data-bg="${esc(im)}"` : ''}>${im ? '' : '🍽️'}</div><div class="t">${esc(t)}</div>${m ? `<div class="m">${esc(m)}</div>` : ''}</button>`;
const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { lazyIO.unobserve(e.target); lazyShow(e.target); } }), {rootMargin:'500px'}) : null;
function lazyShow(el) { const u = el.dataset.bg; if (!u) return; el.removeAttribute('data-bg'); const i = new Image(); if (/weserv/.test(u)) i.crossOrigin = 'anonymous'; i.onload = () => { el.style.backgroundImage = `url('${String(u).replace(/['"()\\\s]/g, encodeURIComponent).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}')`; }; i.onerror = () => { const m = u.match(/weserv\.nl\/\?url=([^&]+)/); if (m) { el.dataset.bg = 'https://' + m[1]; lazyShow(el); } else el.textContent = '🍽️'; }; i.src = u; }
const lazyBg = root => root && root.querySelectorAll('[data-bg]').forEach(e => lazyIO ? lazyIO.observe(e) : lazyShow(e));
const svList = sub => SVIJET.map((x, i) => [x, i]).filter(([x]) => svIn(x, sub) && !badText(x.e + ' ' + x.t));
function fillSvijet() {
  const sub = ui.svsub || 'all', l = svList(sub);
  $('#dgrid').innerHTML = subChips(SV_SUB, sub, 'svsub') + `<p class="muted hint">${recN(l.length)} na bosanskom. Rade i bez interneta (slike se učitaju prvi put uz internet).</p><div class="grid">${l.map(([x, i]) => lcard('svopen', i, svImg(x), x.t, [x.a, mins(x.m)].filter(Boolean).join(', '))).join('')}</div>`; lazyBg($('#dgrid'));
}
function svDm(i) {
  const x = SVIJET[i], [ph, li] = x.f || [], n = x.n || [];
  return {id:'uni:' + x.s, title:x.t, img:svImg(x, 1000), cat:SV_CAT[x.c] || 'Svijet', area:x.a, ingredients:x.i, steps:x.k, credit:`Recept: UniTools, CC BY-SA 4.0 (prevedeno i prilagođeno).${ph ? ` Foto: ${ph}${li ? ', ' + li : ''}.` : ''}`, link:'https://theunitools.com/recipes/' + x.s,
    rec:{time:String(x.m || ''), servings:String(x.p || ''), mode:'servings', tags:[x.c === 'dessert' ? 'Slatko' : x.c === 'breakfast' ? 'Doručak' : 'Svijet'], src:'UniTools', url:'https://theunitools.com/recipes/' + x.s, nut:{kcal:String(n[0] || ''), p:String(n[1] || ''), c:String(n[2] || ''), f:String(n[3] || '')}}};
}
ACT.svsub = id => { ui.svsub = id; fillSvijet(); };
ACT.svopen = id => { ui.dm = svDm(+id); go('dmeal'); };

/* ---------- novo u svijetu: najnoviji recepti s poznatih blogova ----------
   Čita se samo naslov, slika i link (jednom dnevno); recept se otvori tek kad ga dodirneš, direktno s bloga. */
const BLOGS = ['sallysbakingaddiction.com', 'preppykitchen.com', 'www.loveandlemons.com', 'bromabakery.com', 'handletheheat.com', 'www.modernhoney.com', 'www.jocooks.com', 'natashaskitchen.com', 'thebigmansworld.com', 'butternutbakeryblog.com', 'cafedelites.com', 'celebratingsweets.com', 'damndelicious.net', 'minimalistbaker.com', 'rasamalaysia.com', 'sweetestmenu.com', 'thewoksoflife.com', 'www.biggerbolderbaking.com', 'www.gimmesomeoven.com', 'www.halfbakedharvest.com', 'www.janespatisserie.com', 'www.kitchensanctuary.com', 'www.lifeloveandsugar.com', 'www.skinnytaste.com', 'www.spendwithpennies.com', 'www.themediterraneandish.com'];
const SWEET_RE = /cake|cookie|brownie|blondie|\bpies?\b|tart\b|pudding|muffin|fudge|\bbars?\b|chocolate|caramel|sweet(?! potato)|donut|doughnut|cinnamon roll|scone|biscotti|frosting|crumble|cobbler|crisp\b|truffle|candy|bark\b|tiramisu|banana|macaron|mousse|waffle|pancake|ice cream|meringue|pavlova|toffee|cupcake|strudel|danish|shortbread|gingerbread|snickerdoodle|marshmallow|s'mores|parfait|custard|french toast|christmas crack|candied|icing|crinkle|s.mores|bliss|pumpkin roll|oreo|babka|baklava|kn[ao]f|dessert|sundae|jello|jell-o|gelato|cr[eè]pe/i;
const LIST_RE = /^\d+\+?\s|\b\d+\+? (best|easy|healthy|recipes|ideas|days?)|recipes\b|\bideas\b|\bmenu\b|guide|gift|meal plan|meal prep plan|how to|what to|\btips\b|challenge|favorites|giveaway|cookbook|newsletter|review|best of|round-?up|this week|weekly|newsl|\bdeals\b|appetizers and|desserts for|^\d+:|holidays:|favorite things|professional chef|cocktail|punch\b|martini|margarita/i;
const TWM = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';
const twm = p => { const f = p.split('/').at(-1); return `${TWM}${p}/500px-${f}`; };
/* jela koja su svijet osvojila zadnjih godina: naziv, šta se traži na blogovima, slika (Wikimedia Commons) */
const TREND = [
  ['Dubai čokolada', 'dubai chocolate', 'f/f0/Dubai_chocolate_on_a_plate_02.jpg', 1], ['Baskijski cheesecake', 'basque cheesecake', 'b/bd/San_Sebastian_Cheesecake.jpg', 1], ['Pečena feta pasta', 'baked feta pasta', '7/7c/Baked_feta_pasta.jpg'], ['Butter chicken', 'butter chicken', '3/3c/Chicken_makhani.jpg'],
  ['Matcha kolači', 'matcha', '9/97/Making_matcha_sponge_cake_at_home_04.jpg', 1], ['Smash burger', 'smash burger', 'e/e4/Sriracha_Double_Smash_Burger.jpg', 0, 'beef'], ['Lotus (Biscoff) cheesecake', 'biscoff', '3/30/Lotus_Cheesecake_-_Hundred.jpg', 1], ['Korejska pohana piletina', 'korean fried chicken', 'a/a8/BBQ_Yangnyeom_chicken_Korean_fried_chicken.jpg'],
  ['Cinnamon rolls', 'cinnamon rolls', '2/2a/Cinnamon_rolls_glazed%2C_July_2009.jpg', 1], ['Birria tacos', 'birria', '9/9f/Birria_tacos%2C_birria_consomme.jpg', 0, 'beef'], ['Tres leches', 'tres leches', 'c/ca/Tres_leches_cake.jpg', 1], ['Poke bowl', 'poke bowl', 'c/c8/Salmon_%26_Tuna_Poke_Bowl_%28M%29_with_Spicy_Mayo_sauce_-_Kitokito_2025-04-25.jpg'],
  ['Banana bread', 'banana bread', '5/55/Banana_bread_slices.jpg', 1], ['Ramen', 'ramen', 'b/b9/Nissanchickenrameninabowl-oct-2014.jpg'], ['Red velvet', 'red velvet', '1/13/Red_velvet_cake_slice.jpg', 1], ['Orange chicken', 'orange chicken', 'f/fc/Orange_chicken_with_fried_rice_%286248047264%29.jpg'],
  ['Lava kolač', 'lava cake', '6/6b/Chocolate_Fondant.jpg', 1], ['Azijski knedlići', 'dumplings', '7/7f/Potstickers_with_sauce_-_Massachusetts.jpg'], ['Brownies', 'brownies', '7/7a/Chocolate_brownies_without_table.jpg', 1], ['Shakshuka', 'shakshuka', 'b/b6/Liat_Portal_for_Foodie_Disorder_-_Shakshuka_cooked_at_home.jpg'],
  ['Tiramisu', 'tiramisu', '0/0e/Piece_of_tiramisu_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg', 1], ['Mochi', 'mochi', '0/05/Mochi_Ice_Cream.jpg', 1], ['Pavlova', 'pavlova', '4/42/Pavlova_Dessert.jpg', 1], ['Churros', 'churro', '4/47/Chocolate_con_churros_de_lazo.jpg', 1], ['Kolač s pistacijama', 'pistachio', '5/51/Double_crumble_pistachio_cake_%28close-up%29.jpg', 1]
];
const NV_SUB = [['trend', '🔥 U trendu'], ['sweet', '🍰 Slatko'], ['salty', '🍲 Slano'], ['new', '🆕 Najnovije']];
const wpT = x => dec(x && x.rendered || '').replace(/\s*[\[(][^\])]*[\])]\s*\.?$/, '').replace(/\s+recipe\.?$/i, '').replace(/\.$/, '').trim();
function wpItem(h, p) {
  const m = p._embedded && p._embedded['wp:featuredmedia'], sz = m && m[0] && m[0].media_details && m[0].media_details.sizes || {}, a = Object.values(sz).filter(x => x.width >= 380 && x.width <= 800 && x.height >= 330).sort((x, y) => x.width - y.width)[0];
  const og = p.yoast_head_json && p.yoast_head_json.og_image; let im = a && a.source_url || m && m[0] && m[0].source_url || p.jetpack_featured_media_url || og && og[0] && og[0].url || ''; if (!/^https:\/\//.test(im)) im = '';
  return {h, u:p.link, t:wpT(p.title), d:String(p.date || '').slice(0, 10), im};
}
const nvOk = x => x.t && /^https:\/\//.test(x.u || '') && x.im && !LIST_RE.test(x.t) && !badText(x.t) && (showPork() || !/charcuterie|antipasto|cassoulet/i.test(x.t));
const wpGet = (h, q, ms = 15000) => fetchT(`https://${h}/wp-json/wp/v2/posts?${q}&_embed=wp:featuredmedia&_fields=link,title,date,_links,_embedded`, {}, ms).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(l => l.map(p => wpItem(h, p)));
let nvBusy = null;
async function novoLoad(force) { // jednom dnevno; blog koji ne odgovori zadržava staro
  const c = ui.novo || await DB.get('novo').catch(() => null) || {t:0, items:[]}; ui.novo = c;
  if (!force && Date.now() - c.t < 864e5 && c.items.length) return c;
  return nvBusy = nvBusy || (async () => {
    const by = {}; c.items.forEach(x => (by[x.h] = by[x.h] || []).push(x)); let ok = 0; const q = [...BLOGS];
    const work = async () => { while (q.length) { const h = q.shift(); try { by[h] = (await wpGet(h, 'per_page=12')).filter(x => x.t && !LIST_RE.test(x.t)); ok++; } catch {} } };
    await Promise.all([1, 2, 3, 4, 5, 6].map(work)); nvBusy = null;
    if (!ok) { if (c.items.length) return c; throw new Error('mreža'); }
    ui.novo = {t:Date.now(), items:Object.values(by).flat().sort((a, b) => a.d < b.d ? 1 : -1)}; DB.set('novo', ui.novo).catch(() => {}); return ui.novo;
  })();
}
const host = h => h.replace(/^www\./, '');
const nvCard = x => lcard('nvopen', x.u, x.im, x.t, host(x.h));
function nvMix(l) { // da se isti blog ne nađe pet puta zaredom
  const g = new Map(); l.forEach(x => g.set(x.h, [...(g.get(x.h) || []), x])); const o = []; for (let i = 0; o.length < l.length; i++) for (const v of g.values()) if (v[i]) o.push(v[i]); return o;
}
async function fillNovo() {
  const sub = ui.nvsub || 'trend', box = () => ui.cat === 'NOVO' && (ui.nvsub || 'trend') === sub && $('#nv'), head = subChips(NV_SUB, sub, 'nvsub');
  if (sub === 'trend') {
    $('#dgrid').innerHTML = head + `<p class="muted hint">Jela koja se zadnjih godina najviše kuhaju po svijetu. Dodirni jelo i dobićeš recepte s poznatih blogova.</p><div class="grid">${TREND.map((x, i) => [x, i]).filter(([x]) => x[4] !== 'beef' || showBeef()).map(([x, i]) => lcard('nvtrend', i, twm(x[2]), x[0], x[3] ? 'Slatko' : 'Slano')).join('')}</div><p class="muted" style="font-size:12px;margin-top:12px">Fotografije: autori na Wikimedia Commons (CC licence).</p>`; lazyBg($('#dgrid')); novoLoad().catch(() => {}); return;
  }
  $('#dgrid').innerHTML = head + '<div id="nv"><div class="spin">Čitam najnovije s blogova…</div></div>';
  try {
    const c = await novoLoad(); if (!box()) return; let l = c.items.filter(nvOk);
    if (sub === 'sweet') l = nvMix(l.filter(x => SWEET_RE.test(x.t))); else if (sub === 'salty') l = nvMix(l.filter(x => !SWEET_RE.test(x.t)));
    ui.nvn = ui.nvn || 40; const more = l.length - ui.nvn;
    box().innerHTML = l.length ? `<p class="muted hint">Osvježava se jednom dnevno. Naslovi su na engleskom, a sastojci se prikažu na bosanskom i u gramima.</p><div class="grid">${l.slice(0, ui.nvn).map(nvCard).join('')}</div>${more > 0 ? `<button class="btn s" data-a="nvmore">Prikaži još (${more})</button>` : ''}` : '<div class="empty">Trenutno nema novih recepata.</div>'; lazyBg(box());
  } catch { if (box()) box().innerHTML = '<div class="empty">Blogovi se ne mogu otvoriti (mreža?).<br><button class="btn s" data-a="retry">Pokušaj ponovo</button></div>'; }
}
ACT.nvsub = id => { ui.nvsub = id; ui.nvn = 40; fillNovo(); };
ACT.nvmore = () => { ui.nvn += 40; const y = scrollY; fillNovo().then(() => scrollTo(0, y)); };
/* pretraga blogova; riječi se traže cijele („ube“ nije „Cube Steak“) */
async function blogSearch(q, n = 10) {
  const key = 'bs:' + q.toLowerCase(); if (cache[key]) return cache[key];
  const sweet = SWEET_RE.test(q) || /matcha|mochi|tres leches|biscoff|velvet|churro|pistachio|dubai/i.test(q), w = q.toLowerCase().split(/\s+/).filter(x => x.length > 2).map(x => x.replace(/s$/, '')), hit = t => w.every(x => new RegExp('(^|[^a-z])' + x.replace(/[^a-z]/g, '') + '(s|es)?($|[^a-z])', 'i').test(t));
  const pref = sweet ? ['bromabakery.com', 'handletheheat.com', 'preppykitchen.com', 'sweetestmenu.com', 'www.biggerbolderbaking.com', 'www.lifeloveandsugar.com', 'butternutbakeryblog.com', 'www.janespatisserie.com', 'sallysbakingaddiction.com', 'natashaskitchen.com', 'www.loveandlemons.com', 'thebigmansworld.com'] : ['damndelicious.net', 'www.skinnytaste.com', 'cafedelites.com', 'www.jocooks.com', 'natashaskitchen.com', 'www.spendwithpennies.com', 'thewoksoflife.com', 'rasamalaysia.com', 'www.loveandlemons.com', 'minimalistbaker.com', 'www.kitchensanctuary.com', 'www.halfbakedharvest.com', 'www.themediterraneandish.com'];
  let ok = 0; const r = await Promise.all(pref.slice(0, n).map(h => wpGet(h, `per_page=4&orderby=relevance&search=${encodeURIComponent(q)}`, 12000).then(l => { ok++; return l; }).catch(() => [])));
  if (!ok) throw new Error('mreža'); const all = r.flat().filter(nvOk).filter(x => hit(x.t)); return cache[key] = nvMix(all);
}
ACT.nvtrend = async id => {
  const x = TREND[+id]; ui.tq = x[1]; ui.trendT = x[0]; ui.cat = 'TREND'; render(true);
};
async function fillTrend() {
  const q = ui.tq, own = SVIJET.map((x, i) => [x, i]).filter(([x]) => fold(x.e + ' ' + x.t).includes(fold(q))), box = () => ui.cat === 'TREND' && ui.tq === q && $('#nv');
  $('#dgrid').innerHTML = `<div class="top"><button class="link" data-a="cat" data-id="NOVO">‹ U trendu</button></div><h2>${esc(ui.trendT || q)}</h2>${own.length ? `<div class="grid" style="margin-bottom:14px">${own.map(([x, i]) => lcard('svopen', i, svImg(x), x.t, 'Na bosanskom')).join('')}</div>` : ''}<div id="nv"><div class="spin">Tražim najbolje recepte…</div></div>`; lazyBg($('#dgrid'));
  try { const l = await blogSearch(q, 12); if (!box()) return; box().innerHTML = l.length ? `<div class="grid">${l.map(nvCard).join('')}</div>` : own.length ? '' : '<div class="empty">Nisam našao recept za ovo jelo.</div>'; lazyBg(box()); }
  catch { if (box()) box().innerHTML = '<div class="empty">Blogovi se ne mogu otvoriti (mreža?).<br><button class="btn s" data-a="retry">Pokušaj ponovo</button></div>'; }
}
/* recept s WordPress bloga (dodaci WP Recipe Maker, Tasty, Mediavine), bez posrednika */
async function wpRecipe(url) {
  const U = new URL(url), slug = U.pathname.split('/').filter(Boolean).at(-1); if (!slug) throw new Error('norecipe');
  const r = await fetchT(`${U.origin}/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}&_fields=title,content,jetpack_featured_media_url,yoast_head_json.og_image`, {}, 15000); if (!r.ok) throw new Error('fetch');
  const j = (await r.json())[0]; if (!j) throw new Error('norecipe');
  const d = new DOMParser().parseFromString(j.content.rendered, 'text/html'); d.querySelectorAll('script,style,noscript,.wprm-recipe-ingredient-checkbox,.wprm-checkbox-container').forEach(e => e.remove());
  const one = d.querySelector('.wprm-recipe-container,.tasty-recipes,.mv-create-card') || d, tx = e => e.textContent.replace(/[▢☐□]/g, '').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim(), all = s => [...one.querySelectorAll(s)];
  const ing = [], add = (h, l) => { if (h && l.length) ing.push(h.replace(/:$/, '') + ':'); ing.push(...l); };
  const gr = all('.wprm-recipe-ingredient-group');
  if (gr.length) gr.forEach(g => { const h = g.querySelector('.wprm-recipe-group-name'); add(h ? tx(h) : '', [...g.querySelectorAll('.wprm-recipe-ingredient')].map(tx)); });
  else { const l = [...new Set(all('.tasty-recipes-ingredients li,.tasty-recipes-ingredients-body li'))]; add('', (l.length ? l : all('.mv-create-ingredients li')).map(tx)); }
  let st = all('.wprm-recipe-instruction-text'); if (!st.length) st = [...new Set(all('.tasty-recipes-instructions li,.tasty-recipes-instructions-body li'))]; if (!st.length) st = all('.mv-create-instructions li');
  if (ing.length < 2 || !st.length) throw new Error('norecipe');
  const sv = one.querySelector('.wprm-recipe-servings,.tasty-recipes-yield,.mv-create-yield'), hm = q => { const e = n => { const x = one.querySelector(`.wprm-recipe-${q}_time-${n}`); return x ? parseInt(x.textContent) || 0 : 0; }; return e('days') * 1440 + e('hours') * 60 + e('minutes'); };
  const tt = one.querySelector('.tasty-recipes-total-time,.mv-create-time-total'), tm = hm('total') || (hm('prep') + hm('cook')) || (tt ? stepMin(tx(tt)) : 0), nu = k => { const e = one.querySelector(`.wprm-nutrition-label-text-nutrition-container-${k} .wprm-nutrition-label-text-nutrition-value`); return e ? String(Math.round(parseFloat(e.textContent)) || '') : ''; };
  const og = j.yoast_head_json && j.yoast_head_json.og_image, pic = j.jetpack_featured_media_url || og && og[0] && og[0].url || '';
  return {title:wpT(j.title), img:/^https:/.test(pic) ? pic : '', ingredients:ing.filter(Boolean).join('\n'), steps:metricText(st.map(tx).filter(x => x.length > 3).join('\n')), rec:{time:String(tm || ''), servings:sv ? (tx(sv).match(/\d+/) || [''])[0] : '', mode:'servings', nut:{kcal:nu('calories'), p:nu('protein'), c:nu('carbohydrates'), f:nu('fat')}, src:host(U.hostname), url}};
}
ACT.nvopen = async (url, t) => {
  const im = t.querySelector('.im'), bg = im && im.style.backgroundImage.replace(/^url\(["']?|["']?\)$/g, ''), ti = t.querySelector('.t').textContent; ui.dm = null; go('dmeal'); const tok = ui.dmT = uid();
  try {
    const x = cache['wp:' + url] = cache['wp:' + url] || await wpRecipe(url); if (ui.dmT !== tok || ui.view !== 'dmeal') return;
    if (x.ingredients.split('\n').some(l => badText(l))) { ui.novo && (ui.novo.items = ui.novo.items.filter(k => k.u !== url)); toast('Ovaj recept sadrži meso koje si isključio, pa je sakriven'); goBack(); return; }
    const sweet = SWEET_RE.test(x.title); ui.dm = {id:'wp:' + url, en:true, title:x.title || ti, img:x.img || bg, cat:sweet ? 'Slatko' : 'Slano', area:x.rec.src, ingredients:x.ingredients, steps:x.steps, link:url, credit:`Recept je s bloga ${x.rec.src}. Spremi ga za sebe; ako ti se svidi, posjeti blog.`, rec:{...x.rec, tags:[sweet ? 'Slatko' : 'Svijet']}}; render(true);
  } catch { if (ui.dmT !== tok || ui.view !== 'dmeal') return; goBack(); modal(`<h3>${esc(ti)}</h3><p class="muted hint">Ovaj blog trenutno ne da pročitati recept u aplikaciji. Možeš ga otvoriti na njihovoj stranici.</p><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Otvori na blogu ↗</a><button class="btn s" data-a="closem">Zatvori</button>`); }
};

/* ---------- pametne porcije: so, začini i kvasac se ne množe isto kao brašno ---------- */
const DAMP = /^(so|sol|soli|soja sos\w*|papar|papra|biber\w*|cimet\w*|kumin\w*|kurkum\w*|origan\w*|bosilj\w*|timijan\w*|majcin\w*|ruzmarin\w*|lovor\w*|cili\w*|chili|muskatn\w*|klincic\w*|karanfil\w*|djumbir\w*|curry|kari|korijander\w*|kvasac|kvasca|vegeta|vegete|zacin\w*|garam|sumak\w*|kardamom\w*|piment\w*|anis\w*|kim|kima|safran\w*|aleva|vanilij\w*)$/;
const DAMP2 = /^(ljut|slatk|mljeven|dimljen|tucan|crven)\w* (paprik\w*( u prahu)?|papar|papra|biber\w*)|(mljeven|u prahu|suh|ekstrakt)/;
const dampMemo = new Map();
function dampen(name, f) {
  if (!(f > 0) || Math.abs(f - 1) < .005) return f; let d = dampMemo.get(name);
  if (d === undefined) { const w = fold(name).replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(), t = w.split(' ').filter(x => !/^(suh\w*|svjez\w*|mljeven\w*|morsk\w*|krupn\w*|sitn\w*|crn\w*|bijel\w*|instant|list\w*|prah\w*|mlet\w*)$/.test(x)); d = DAMP.test(t[0] || '') || (DAMP2.test(w) && aisleOf(name) === 'spices'); dampMemo.set(name, d); }
  return d ? Math.pow(f, .8) : f;
}

/* ---------- dan ranije ---------- */
function aheadStep(r) { // korak koji traje preko noći ili više sati, a ne kuha se
  return stepList(r).find(s => { const t = fold(s); return /preko noci|prek noci|cez noc|overnight|dan ranije|dan prije|prethodn\w+ (dan|vece)/.test(t) || (stepMin(s) >= 240 && /(friz|hladnj|ohlad|marin|odmar|odmor|odlez|stoj|natop|namoc|potop|dize|diza|naraste|refriger|chill|soak|marinat|rest|rise|freez|zamrz)/.test(t) && !/(kuha|dinsta|krcka|pece|peci|simmer|bake|slow cook)/.test(t)); }) || '';
}
function tomorrowNote() {
  const d = new Date(); d.setDate(d.getDate() + 1); const day = S.plan[dkey(d)] || {}, l = SLOTS.map(([k]) => planEntry(day[k])).map(e => e && recipe(e.id)).filter(r => r && aheadStep(r));
  return l.length ? `<button class="note n3" data-a="ahead">Danas pripremi za sutra:<br>${[...new Set(l.map(r => esc(r.title)))].slice(0, 2).join('<br>')}</button>` : '';
}
ACT.ahead = () => {
  const d = new Date(); d.setDate(d.getDate() + 1); const day = S.plan[dkey(d)] || {}, l = [...new Set(SLOTS.map(([k]) => planEntry(day[k])).map(e => e && recipe(e.id)).filter(r => r && aheadStep(r)))];
  modal(`<h3>Pripremi danas za sutra</h3>${l.map(r => `<div class="item" style="display:block"><b>${esc(r.title)}</b><p class="muted hint" style="margin:6px 0">${esc(aheadStep(r))}</p><button class="btn s" style="margin:0" data-a="ropen" data-id="${r.id}">Otvori recept</button></div>`).join('')}`);
};

/* ---------- otvoreno: koliko dana traje nakon otvaranja (oprezne procjene za frižider) ---------- */
const OPEN_D = [[/(sirce|sirup|suh\w* (mes|mlijek|mlek)|mlijek\w* u prahu|cokolad|keks|bombon)/, 0], [/(piletin|pilec|puret|purec|curet|curec|junet|junec|teletin|teleci|govedin|govedj|goved\w* mes|mljeven\w* mes|mlet\w* mes|janjet|losos|bakalar|oslic|skamp|\briba|\bribe|\bmeso)/, 2], [/kondenz\w* mlijek/, 7], [/kokosov\w* mlijek|biljn\w* mlijek|bademov\w* mlijek|zoben\w* (mlijek|napit)/, 5], [/(vrhnj|slatk\w* pavlak|smetan|kisel\w* pavlak|pavlak|mileram)/, 5], [/(mlijek|mlek)/, 4], [/(jogurt|kefir|skyr|acidof)/, 5], [/(mozzarel|mozarel|ricott|mascarpon|krem sir|mlad\w* sir|zrnat\w* sir|skut|svjez\w* sir|namaz\w* od sira)/, 5], [/(feta|bijel\w* sir|kajmak)/, 7], [/(parmez|gaud|goud|ement|trapist|kackavalj|tvrd\w* sir|\bsir(a|evi)?\b)/, 21], [/(hrenov|virsl|sunk|salam|narezak|mortadel|prsut|pasteta|kobas)/, 4], [/(pelat|pasat|salca|paradajz sos|umak od rajcic|umak od paradajz)/, 5], [/(ajvar|pindzur|pindjur|lutenic)/, 10], [/pesto/, 7], [/(majonez|tartar)/, 45], [/(kecap|ketchup|senf|gorusic|soja sos|sriracha)/, 90], [/(dzem|marmelad|pekmez|slatko od)/, 30], [/(\bsok|nektar)/, 5], [/(masline|maslina|kisel\w* krastav|kornison|kapar|cvekl|feferon)/, 21], [/(tunjevin|tuna|sardin|kukuruz secerac|grah|slanutak|grasak)/, 3], [/hum+us/, 5], [/(tofu)/, 4]];
const openDays = n => { const h = OPEN_D.find(([re]) => re.test(fold(n).replace(/dj/g, 'dj'))); return h ? h[1] : 0; };
function openBox(it) {
  const n = openDays(it.name), d = it.op ? new Date(it.op + 'T00:00:00') : null;
  return it.op ? `<div class="openb"><span class="sp">Otvoreno ${d.getDate()}.${d.getMonth() + 1}.${n ? ` Najbolje potrošiti za ${n} dana od otvaranja.` : ''}</span><button class="link" data-a="unopen" data-id="${it.id}">Poništi</button></div>` : `<button class="btn s" data-a="openit" data-id="${it.id}">📂 Otvorio/la sam danas${n ? ` (traje oko ${n} d)` : ''}</button>`;
}
ACT.openit = id => { const it = S.stock.find(x => x.id === id); if (!it) return; const n = openDays(it.name), e = n && addDays(n); it.op = dkey(new Date()); it.ex0 = it.exp || ''; if (n && (!it.exp || it.exp > e)) it.exp = e; save(); closeModal(); render(); toast(n ? `${it.name}: potroši za ${Math.max(0, daysLeft(it.exp))} dana` : `${it.name}: zapisano da je otvoreno`); }; // suhe namirnice zadržavaju svoj rok
ACT.unopen = id => { const it = S.stock.find(x => x.id === id); if (!it) return; it.exp = it.ex0 || ''; delete it.op; delete it.ex0; save(); closeModal(); render(); };

/* ---------- uvoz zalijepljenog teksta (Viber, Instagram, stranica) ---------- */
const sentences = s => s.replace(/([.!?])\s*(?=\p{Lu})/gu, '$1\n').split('\n').map(x => x.trim()).filter(Boolean);
function parseText(t) {
  const PIC = /^\s*(?:[-–•·▢✔✅👉🔸▪️*]+|\p{Extended_Pictographic}+)\s*/u;
  const cl = s => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_#>`\u200b]+(?=\s|$|[*_#>`])|(^|\s)[*_>`\u200b]+/g, '$1').replace(/#[\p{L}\d_]+/gu, '').replace(PIC, '').replace(/\s+/g, ' ').trim();
  const HA = /^(sastojci|sestavine|potrebno je|potrebno|potrebni sastojci|namirnice|ingredients)\b|(?:potrebujemo|potrebno je|trebat će vam|trebaće vam|trebate|potrebno):$/i, HB = /^(priprema|način pripreme|nacin pripreme|postupak|postopek|priprava|izrada|pripremanje|preparation|method|directions|instructions)\b/i;
  const E = /^(prijatno|dober tek|dobar tek|u slast|preberite|pročitajte|čitajte|pogledajte|oglejte|znate li|bonus|komentari|izvor|foto|video|oznake|tagovi|podijeli|deli|povezane|vezane|sorodne|priporočene|preporučujemo|više vijesti|pratite|za objavljivanje|zadnje novice|srodni|napomena o|pridružite|registrirajte|recept za .* poslala|kuham, ?ne)/i, SK = /^(tekst se nastavlja|oglas|foto:)/i;
  const Un = '(?:g|gr|dag|dkg|kg|ml|cl|dl|l|žlic\\w*|zlic\\w*|žličk\\w*|žličic\\w*|kašik\\w*|kasik\\w*|kašičic\\w*|kasicic\\w*|šolj\\w*|solj\\w*|šalic\\w*|čaš\\w*|cas[ae]\\b|glavic\\w*|čen\\w*|češnj\\w*|režnj\\w*|strok\\w*|kom\\w*|kos\\w*|šč?ep\\w*|prstohvat\\w*|malo|pakov\\w*|pakl\\w*|paket\\w*|vrećic\\w*|kesic\\w*|cups?|tbsp|tsp|oz|lbs?)';
  const Q = new RegExp('^(?:cca\\s*|oko\\s*)?(?:[\\d½¼¾⅓⅔][\\d\\s,./–\\-½¼¾]*\\s*' + Un + '?(?![\\p{L}])|' + Un + '\\s)', 'iu'), L = [];
  // sve u jednom redu: „Gibanica: 500 g kora, 4 jaja… Umutiti jaja…“
  const src = String(t || '').split(/\r?\n/), flat = src.map(x => x.trim()).filter(Boolean);
  if (flat.length === 1 && flat[0].length > 60) { const m = flat[0].match(/^([^:.\d]{3,60})[:.]\s*(.+)$/s), b = m ? m[2] : flat[0], cut = b.search(/[.!]\s+(?=\p{Lu})/u), li = cut > 0 ? b.slice(0, cut).split(/,(?!\d)\s*/) : []; if (li.filter(x => Q.test(x.trim())).length > 1) return {title:(m ? m[1] : '').trim(), ing:li.map(x => x.trim()).filter(Boolean), steps:sentences(b.slice(cut + 1)).filter(x => x.length > 4)}; }
  for (const raw of src) { const s = cl(raw); if (!s) continue; const m = s.match(/^((?:sastojci|sestavine|priprema|priprava|postupak|postopek)[^:]{0,45}:)\s*(\S.+)$/i); for (const p of m ? [m[1], m[2]] : [s]) L.push({raw:p === s ? raw : p, s:p, h:/^#{1,4}\s/.test(raw.trim())}); }
  const split = s => { const r = s.replace(new RegExp('([\\p{Ll})])(?=\\d+[\\d,./]*\\s*' + Un + '\\b)', 'giu'), '$1\n').split('\n'); return r.length > 2 ? r : [s]; }, HL = x => x && HB.test(x.s) && x.s.length < 70;
  let best = null; const take = (ai, b) => {
    while (b > ai && HL(L[b - 1])) b--; const sb = b + (HL(L[b]) ? 1 : 0), ing = [], st = [];
    for (const x of L.slice(ai, b)) { if (E.test(x.s)) break; if (SK.test(x.s)) continue; for (const y of split(x.s)) if (y.length < 120) ing.push(y.trim()); }
    for (const x of L.slice(sb)) { if (SK.test(x.s)) continue; if (E.test(x.s) || (x.h && !/\d/.test(x.s) && st.length) || /^(Image|https?:)/.test(x.s)) break; if (x.s.length > 13) st.push(x.s.replace(/^(?:korak\s*)?\d+\s*[.):]\s*/i, '')); else if (st.length && !/^\d+[.)]?$/.test(x.s)) break; }
    const steps = st.length === 1 ? sentences(st[0]).filter(s => s.length > 5) : st, sc = ing.length * 2 + steps.length; if (ing.length > 1 && steps.length && (!best || sc > best.sc)) best = {sc, ing, steps, ai};
  };
  for (let a = 0; a < L.length; a++) if (HA.test(L[a].s) && L[a].s.length < 70) for (let i = a + 1; i < Math.min(L.length, a + 45); i++) if (HL(L[i])) { take(a + 1, i + 1); break; }
  if (!best && !/^URL Source:/m.test(t)) { let a = -1, b = -1, bl = 0; for (let i = 0; i < L.length; i++) { let j = i, n = 0, miss = 0; while (j < L.length && miss < 2 && L[j].s.length < 90) { if (Q.test(L[j].s)) { n++; miss = 0; } else miss++; j++; } j -= miss; if (n > bl) { bl = n; a = i; b = j; } } if (bl >= 3) { while (a < b && !Q.test(L[a].s)) a++; take(a, b); } }
  if (!best) return null; const first = L.find(x => x.s.length > 3 && x.s.length < 80 && !Q.test(x.s) && !HA.test(x.s) && !HB.test(x.s)), ti = (String(t).match(/^Title:\s*(.+)$/m) || [])[1];
  return {title:(ti || (first ? first.s : '')).split(/\s+[|–]\s+/)[0].replace(/[\p{Extended_Pictographic}\ufe0f]/gu, '').replace(/[:\s]+$/, '').trim(), ing:best.ing, steps:best.steps};
}
const nicer = s => s === s.toUpperCase() && /[A-ZČĆŽŠĐ]{4}/.test(s) ? s[0] + s.slice(1).toLowerCase() : s;
function textDraft(t) {
  const x = parseText(t), d = newDraft(); if (!x) return null; d.title = nicer(x.title).slice(0, 90); const en = /\b(the|until|with|and|into)\b/i.test(x.steps.join(' ')); d.ingredients = x.ing.map(l => (en && bsLine(l)) || (isHead(l) ? l : metricLine(l))).join('\n'); d.steps = metricText(x.steps.join('\n'));
  const sv = String(t).match(/(?:za|sestavine za|porcij\w*:?|broj porcija:?|serves|servings:?)\s*(\d{1,2})\s*(?:osob|oseb|porcij|ljudi|people)?/i); if (sv && /osob|oseb|porcij|ljudi|serv/i.test(sv[0])) d.servings = sv[1]; const m = x.steps.map(stepMin).reduce((a, b) => a + (b < 240 ? b : 0), 0); if (m) d.time = String(m); return d;
}
const RCI = '<label class="btn s">🖼️ Iz slike ili screenshota<input id="ocrrec" type="file" accept="image/*" hidden></label>';
ACT.pastask = () => {
  modal(`<h3>Zalijepi recept</h3><p class="muted hint">Kopiraj tekst recepta iz Vibera, s Instagrama ili sa stranice i zalijepi ga ovdje. Sastojke i korake ću razdvojiti, a ti sve provjeriš prije spremanja.</p><form id="pastform"><div class="field"><textarea id="pastin" aria-label="Tekst recepta" style="min-height:190px" placeholder="Palačinke&#10;250 g brašna&#10;2 jaja&#10;5 dl mlijeka&#10;Sve izmiješaj i peci na vrućoj tavi."></textarea></div><button class="btn">Napravi recept</button></form>${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn s" data-a="pastget">📋 Zalijepi kopirano</button>' : ''}${RCI}`);
};
ACT.pastget = async () => { try { const t = await navigator.clipboard.readText(); if (t && $('#pastin')) $('#pastin').value = t; else toast('Nema kopiranog teksta'); } catch { toast('Drži prst u polju i odaberi „Zalijepi“'); } };
function pasteGo(t) {
  t = String(t || '').trim(); if (!t) { toast('Prvo zalijepi tekst'); return; } if (shareIn(t)) return;
  if (/^https?:\/\/\S+$/.test(t)) { closeModal(); ACT.linkgo(t); return; }
  const d = textDraft(t); if (d) { ui.draft = d; closeModal(); go('edit'); toast('Provjeri i spremi'); return; }
  const l = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean); ui.draft = {...newDraft(), title:l.length > 1 && l[0].length < 80 ? l[0] : '', steps:l.slice(l.length > 1 ? 1 : 0).join('\n')}; closeModal(); go('edit'); toast('Nisam prepoznao sastojke. Tekst je u Pripremi, premjesti šta treba.');
}
ACT.linkgo = async u => {
  modal(`<h3>Uvezi s linka</h3><div class="spin">Čitam recept…</div>`); const m = $('#modal').firstChild;
  try { const d = await importLink(u); if (!m.isConnected) return; ui.draft = d; closeModal(); go('edit'); toast(/\b(the|until|with)\b/i.test(d.steps) ? 'Koraci su na engleskom: dodirni „Prevedi na bosanski“' : 'Provjeri i spremi'); }
  catch (e) { if (!m.isConnected) return; modal(`<h3>Uvoz nije uspio</h3><p class="muted hint">${e.message === 'norecipe' ? 'Na toj stranici nisam našao recept u obliku koji mogu pročitati.' : 'Stranica se trenutno ne može otvoriti (mreža ili stranica blokira čitanje).'} Otvori stranicu, kopiraj tekst recepta i zalijepi ga ovdje.</p><button class="btn" data-a="pastask">Zalijepi tekst</button><button class="btn s" data-a="linkagain" data-id="${esc(u)}">Pokušaj ponovo</button>`); }
};
ACT.linkagain = u => ACT.linkgo(u);

/* ---------- čitanje teksta sa slike (Tesseract, radi na telefonu; slika se nigdje ne šalje) ---------- */
let tessW = null, tessCb = null;
function ocrFix(c) { // ravnomjerno osvjetljenje: sjena i zgužvan papir ne smetaju
  const w = c.width, h = c.height, x = c.getContext('2d', {willReadFrequently:true}), d = x.getImageData(0, 0, w, h), p = d.data, g = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
  for (let i = 0; i < w * h; i++) g[i] = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2];
  let mean = 0; for (let i = 0; i < g.length; i += 97) mean += g[i]; mean /= Math.ceil(g.length / 97); if (mean < 95) for (let i = 0; i < g.length; i++) g[i] = 255 - g[i]; // tamni screenshot
  for (let y = 0; y < h; y++) { let r = 0; for (let X = 0; X < w; X++) { r += g[y * w + X]; I[(y + 1) * (w + 1) + X + 1] = I[y * (w + 1) + X + 1] + r; } }
  const R = 30; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const a = Math.max(0, X - R), b = Math.min(w, X + R), e = Math.max(0, y - R), f = Math.min(h, y + R), m = (I[f * (w + 1) + b] - I[e * (w + 1) + b] - I[f * (w + 1) + a] + I[e * (w + 1) + a]) / ((b - a) * (f - e)), k = (y * w + X) * 4; p[k] = p[k + 1] = p[k + 2] = Math.max(0, Math.min(255, (g[y * w + X] / (m || 1) - .55) * 640)); }
  x.putImageData(d, 0, 0); return c;
}
async function ocr(file, say) {
  say('Pripremam čitač… (prvi put oko 10 MB)');
  if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('mreža')); }; document.head.append(s); });
  tessCb = m => { if (m.status === 'recognizing text') say(`Čitam… ${Math.round(m.progress * 100)}%`); };
  tessW = tessW || await Tesseract.createWorker(['slv'], 1, {logger:m => tessCb && tessCb(m), errorHandler:() => {}});
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try {
    await im.decode(); const W = im.naturalWidth, H = im.naturalHeight, k = Math.min(W < 1000 ? 1600 / W : Math.min(1, 1800 / W), Math.sqrt(12e6 / (W * H))), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d', {willReadFrequently:true}); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); say('Čitam…'); const r = await tessW.recognize(ocrFix(c), {rotateAuto:true}); c.width = 0; return r.data.text || '';
  } finally { URL.revokeObjectURL(u); }
}

/* ---------- račun u zalihe ---------- */
const RC_STOP = /^(skupaj|znesek|za plač|vnos plač|davčna|ddv|mastercard|visa|maestro|račun št|osnova|total|ukupno|za platiti|popust skupaj|vmesni znesek|gotovina|kartica)/i;
function receiptItems(t) {
  const L = String(t).split('\n').map(s => s.trim()).filter(Boolean), out = [], P = /\s+[-—–]?[\d.OLI]{1,4}\s?[,.\/]+\s?\d{1,3}\s*[ABCDE4]?\b.*$/; let on = !L.some(s => /^(naziv artikla|artikel\b|izdelek\b|EUR$|vaš nakup|naziv\b)/i.test(s)) && !L.some(s => /^\d{6}\s+\p{L}/u.test(s));
  for (const s of L) {
    if (/^(naziv artikla|artikel\b|izdelek\b|EUR$|vaš nakup|naziv\b)/i.test(s)) { on = true; continue; } if (!on && /^\d{6}\s+\p{L}/u.test(s)) on = true; if (!on) continue; if (RC_STOP.test(s)) { if (out.length) break; continue; }
    if (/popust|EUR\/kg|unovči|^količina|akcija|kupon|lidl plus|^-?\d+ ?%|^[-\d ,.%x×kga*€]+$|\b(d\.o\.o|d\.d|cesta|ulica|tel\b|datum|www\.|blagajn|poslovaln|id za ddv)/i.test(s)) continue;
    const code = (s.match(/^\S?\s*(\d{6})\s+/) || [])[1] || ''; let n = s.replace(/^\S?\s*\d{6}\s+/, '').replace(/\s*\d+[.,]?\d*\s?%(\s?m\.?\s?m\.?)?/gi, '').replace(/\s+[-—–]?\d{1,4}\s?[,.]\s?\d{2}\s*[A-E4€]?\s*$/i, '').replace(P, '').replace(/\s+\d+\s*x?\s*$/i, '').replace(/\s{2,}.*$/, '').trim(); if ((n.match(/\p{L}/gu) || []).length < 3) continue;
    const m = n.match(/(\d+[.,]?\d*)\s?(kg|g|ml|l)\b/i); n = n.replace(/\s*\d+[.,]?\d*\s?(kg|g|ml|l)\b.*$/i, '').replace(/\s*\d+(\/\d+)+\w*.*$/, '').replace(/\s*\d+[.,]\d+\s?%.*$/, '').replace(/^[^\p{L}]+|[\s.,;:'"|*-]+$/gu, '').trim(); if ((n.match(/\p{L}/gu) || []).length < 3) continue;
    const w = m ? m[1].replace(',', '.') + ' ' + m[2].toLowerCase() : '', e = out.find(x => x.n === n && x.w === w); if (e) e.k++; else out.push({n, w, k:1, code});
  }
  return out;
}
const rcKey = x => 'rc:' + (x.code || fold(x.n).replace(/[^a-z0-9]/g, ''));
const rcName = n => { const t = n.toLowerCase(); return t[0].toUpperCase() + t.slice(1); };
ACT.receipt = () => modal(`<h3>Račun u zalihe</h3><p class="muted hint">Dodaj screenshot digitalnog računa (Lidl Plus, Moj M, Spar…) ili ravno uslikan papirni račun. Dobićeš listu koju provjeriš prije dodavanja. Slika ostaje na telefonu.</p><label class="btn" style="margin-top:0">🧾 Odaberi sliku računa<input id="ocrrc" type="file" accept="image/*" hidden></label><button class="btn s" data-a="rcpaste">Zalijepi tekst računa</button><p id="ocrmsg" class="muted" role="status"></p><p class="muted" style="font-size:12px;line-height:1.45">Digitalni računi se čitaju skoro bez greške. Papirni zna imati krive riječi: ispravi ih jednom, i sljedeći put ću ih znati.</p>`);
ACT.rcpaste = () => { modal(`<h3>Račun u zalihe</h3><form id="rcform"><div class="field"><textarea id="rcin" aria-label="Tekst računa" style="min-height:180px" placeholder="Zalijepi tekst računa"></textarea></div><button class="btn">Pročitaj</button></form>`); };
function receiptSheet(t) {
  const l = ui.rc = receiptItems(t).map(x => { const mem = S.codes[rcKey(x)], n = mem ? mem.n : rcName(x.n), a = aisleOf(n), p = x.w ? parseLine(x.w + ' x') : null, b = p && p.qty != null ? toBase(p, x.k) : {q:x.k, u:''}; return {...x, name:n, known:!!mem, skip:mem && mem.skip, a, q:stockQty({q:b.q, u:b.u})}; });
  if (!l.length) { modal(`<h3>Nisam našao artikle</h3><p class="muted hint">Slika je možda mutna ili ukrivo okrenuta. Najbolje radi screenshot digitalnog računa, ili papirni račun uslikan ravno i izbliza.</p><button class="btn" data-a="receipt">Pokušaj s drugom slikom</button><button class="btn s" data-a="closem">Zatvori</button>`); return; }
  modal(`<h3>Šta ide u zalihe?</h3><p class="muted hint">Našao sam ${l.length}. Ispravi naziv ako treba i skini kvačicu sa stvari koje ne želiš.</p>${l.map((x, k) => `<div class="rci"><input type="checkbox" class="rcc" data-k="${k}" ${x.skip || ['home', 'hygiene', 'pets'].includes(x.a) ? '' : 'checked'} aria-label="Dodaj ${esc(x.name)}"><input class="rcn" value="${esc(x.name)}" aria-label="Naziv" autocomplete="off"><input class="rcq" value="${esc(x.q)}" aria-label="Količina" autocomplete="off"></div>`).join('')}<div class="stick"><button class="btn" data-a="rcok">Dodaj u zalihe</button></div>`);
}
ACT.rcok = () => {
  const old = JSON.stringify(S.stock); let n = 0, off = 0;
  document.querySelectorAll('.rci').forEach((r, k) => { const x = ui.rc[k], name = r.querySelector('.rcn').value.trim(), on = r.querySelector('.rcc').checked; if (!name) return; if (name !== rcName(x.n) || !on || x.known) S.codes[rcKey(x)] = {n:name, q:'', ...(on ? {} : {skip:1})}; if (!on) return;
    const p = parseLine(r.querySelector('.rcq').value.trim() + ' x'), b = p.qty != null ? toBase(p, 1) : null, a = aisleOf(name); stockAdd(name, b ? b.q : null, b ? b.u : '', SHELF[a] ? addDays(SHELF[a]) : '', a); n++;
    const i = S.shop.findIndex(s => !s.done && sameItem(s.name, name)); if (i >= 0) { S.shop.splice(i, 1); off++; } });
  save(); closeModal(); if (!n) { toast('Ništa nije označeno'); return; } ui.tab = 'stock'; ui.view = null; ui.loc = 'all'; render(true); if (off) toast(`U zalihama: ${n}. S liste za kupovinu skinuto: ${off}`); else undoToast(`Dodano u zalihe: ${n}`, () => { S.stock = JSON.parse(old); });
};

/* ---------- recept kao link ili QR kod ---------- */
const b64b = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64b = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (b, T, f) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T(f))).arrayBuffer());
async function shareLink(r) {
  const o = {t:r.title, m:r.time, o:r.mode, s:r.servings, i:r.ingredients, k:r.steps, g:r.tags, r:r.src, u:r.url}; if (r.mode === 'pan') o.p = r.pan; if (/^https:/.test(r.img || '') && r.img.length < 220) o.f = r.img; if (r.nut && r.nut.kcal) o.n = r.nut; Object.keys(o).forEach(k => { if (!o[k] || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; });
  const raw = new TextEncoder().encode(JSON.stringify(o)); let c = null; try { if (window.CompressionStream) c = await pipe(raw, CompressionStream, 'deflate-raw'); } catch {}
  return location.origin + location.pathname.replace(/index\.html$/, '') + '#recept=' + (c ? 'z' + b64b(c) : 'j' + b64b(raw));
}
async function readShared(t) {
  const m = String(t).match(/#recept=([zj])([\w-]+)/); if (!m || m[2].length > 60000) throw new Error('link'); let b = unb64b(m[2]); if (m[1] === 'z') b = await pipe(b, DecompressionStream, 'deflate-raw');
  const o = JSON.parse(new TextDecoder().decode(b)), s = (v, n = 200) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '', d = newDraft(); if (!s(o.t)) throw new Error('link');
  Object.assign(d, {title:s(o.t), time:s(o.m, 8), mode:['servings', 'pan', 'cups'].includes(o.o) ? o.o : 'servings', servings:s(o.s, 6), ingredients:s(o.i, 12000), steps:s(o.k, 30000), tags:Array.isArray(o.g) ? o.g.map(x => s(x, 30)).filter(Boolean).slice(0, 12) : [], src:s(o.r, 120), url:/^https?:\/\//.test(o.u || '') ? s(o.u, 600) : '', img:/^https:\/\//.test(o.f || '') ? s(o.f, 400) : ''});
  if (o.p && typeof o.p === 'object') d.pan = {shape:o.p.shape === 'rect' ? 'rect' : 'round', d:+o.p.d || 24, l:+o.p.l || 30, w:+o.p.w || 20}; if (o.n && typeof o.n === 'object') ['kcal', 'p', 'c', 'f'].forEach(k => { d.nut[k] = s(o.n[k], 8); }); return d;
}
function shareIn(t) { if (!/#recept=[zj]/.test(t)) return false; readShared(t).then(d => { ui.shr = d; ui.shrL = t.match(/\S*#recept=[\w-]+/)[0];
  const home = navigator.standalone || matchMedia('(display-mode: standalone)').matches, has = S.recipes.some(r => r.title === d.title && r.ingredients === d.ingredients);
  modal(`<h3>Podijeljen recept</h3>${d.img ? `<div class="hero" ${img(d.img)}></div>` : ''}<h2>${esc(d.title)}</h2><p class="muted hint">${[mins(d.time), baseChip(d), `sastojaka: ${lines(d).filter(x => !isHead(x)).length}`].filter(Boolean).map(esc).join(', ')}</p>${has ? '<p class="warnbox">Ovaj recept već imaš.</p>' : ''}<button class="btn" data-a="shrsave">Spremi u moje recepte</button>${home ? '' : '<button class="btn s" data-a="shrcopy">Kopiraj za aplikaciju na početnom ekranu</button><p class="muted" style="font-size:12.5px;line-height:1.45">Na iPhoneu Safari i aplikacija s početnog ekrana ne dijele podatke. Ako Recepte otvaraš s početnog ekrana: kopiraj, otvori aplikaciju, dodirni + i „Zalijepi recept“.</p>'}`); }).catch(() => toast('Link recepta nije ispravan')); return true; }
ACT.shrsave = async () => { const d = ui.shr; if (!d) return; ui.shr = null; closeModal(); toast('Spremam…'); d.img = await localize(d.img); S.recipes.unshift(d); save(); ui.tab = 'recipes'; go('recipe', d.id); toast('Recept je spremljen'); };
ACT.shrcopy = async () => { try { await navigator.clipboard.writeText(ui.shrL.startsWith('http') ? ui.shrL : location.href.split('#')[0] + '#' + ui.shrL.split('#')[1]); toast('Kopirano. Otvori aplikaciju, + pa „Zalijepi recept“'); } catch { toast('Kopiranje nije uspjelo'); } };
function checkShared() { if (!/^#recept=/.test(location.hash)) return false; const h = location.href; history.replaceState(null, '', location.pathname + location.search); return shareIn(h); }
addEventListener('hashchange', () => { if (ui.ready) checkShared(); });
ACT.rshare = async id => {
  const r = recipe(id); modal(`<h3>Podijeli recept</h3><button class="btn" style="margin-top:0" data-a="shtext" data-id="${r.id}">Pošalji kao tekst</button><button class="btn s" data-a="shlink" data-id="${r.id}">Pošalji link (otvara se u Receptima)</button><div class="qrb qrw" id="qrb"><div class="spin">Pravim QR…</div></div><p class="muted" id="qrt" style="font-size:12.5px;line-height:1.45">Drugi telefon skenira kod kamerom i dobije recept, i bez naloga. Tvoja slika se ne šalje, samo tekst.</p>`);
  const none = t => { const b = $('#qrb'); if (b) { b.remove(); $('#qrt').textContent = t; } };
  try { const link = await shareLink(r); if (link.length > 1900) { none('Recept je predug za QR kod, ali link radi.'); return; } await loadQR(); const q = qrcode(0, 'L'); q.addData(link); q.make(); const b = $('#qrb'); if (b) b.innerHTML = q.createSvgTag({cellSize:4, margin:2, scalable:true}); } catch { none('QR se trenutno ne može napraviti (mreža?). Link i tekst rade.'); }
};
ACT.shtext = id => { const r = recipe(id); shareText(r.title, recipeText(r), 'Recept je kopiran'); };
ACT.shlink = async id => { const r = recipe(id), l = await shareLink(r); if (navigator.share) { try { await navigator.share({title:r.title, url:l}); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(l); toast('Link je kopiran'); } catch { toast('Dijeljenje nije podržano u ovom pregledniku'); } };

/* ---------- tabela pečenja ---------- */
const r5 = x => Math.round(x / 5) * 5;
function ovenList(q) {
  const w = fold(q).split(' ').filter(Boolean), l = OVEN.filter(x => w.every(k => fold(x[0] + ' ' + x[1]).includes(k))), gs = [...new Set(OVEN.map(x => x[1]))];
  return gs.map(g => { const it = l.filter(x => x[1] === g).sort((a, b) => a[0].localeCompare(b[0], 'bs')); return it.length ? `<div class="sec">${g}</div>${it.map(x => { const [a, b] = [r5(x[2]), r5(x[3])].sort((m, n) => m - n), i = OVEN.indexOf(x); return `<button class="item ov1" data-a="ovt" data-id="${i}"><span class="sp"><b>${esc(x[0])}</b><small class="muted sub">${[x[7] ? `oko ${x[7] >= 1000 ? fmtM(x[7] / 1000) + ' kg' : x[7] + ' g'}` : '', x[6] ? `sredina ${x[6]} °C` : '', x[8] ? `odmori ${x[8]} min` : ''].filter(Boolean).join(', ')}</small></span><span class="ovn"><b>${a === b ? a : a + '–' + b} °C</b><small>${x[4] >= 100 ? `${mins(x[4])} – ${mins(x[5])}` : `${x[4]}–${x[5]} min`}</small></span></button>`; }).join('')}` : ''; }).join('') || '<div class="empty">Nema tog jela u tabeli.</div>';
}
ACT.oven = () => modal(`<h3>Tabela pečenja</h3><p class="muted hint">Gornji i donji grijač. S ventilatorom smanji 15–20 °C. Dodirni red za tajmer.</p><div class="field"><input id="ovq" type="search" aria-label="Traži u tabeli" placeholder="npr. krompir, losos, brownies" autocomplete="off"></div><div id="ovl">${ovenList('')}</div><p class="muted" style="font-size:12px;margin-top:12px">Orijentaciona vremena, svaka rerna je drugačija. Izvor: UniTools, CC BY-SA 4.0.</p>`);
ACT.ovt = id => { const x = OVEN[+id]; closeModal(); startTimer(x[4], x[0]); toast(`Tajmer ${mins(x[4])}: ${x[0]}. Tada provjeri, najduže do ${mins(x[5])}.`); };

/* ---------- šta mogu skuhati: gotovi recepti na bosanskom, bez interneta ---------- */
function cookReady() {
  const ex = new Set(expiring().map(i => i.id)), pool = S.stock.map(i => ({n:i.name, soon:ex.has(i.id)})).concat(ui.extra.map(n => ({n})), ['sol', 'papar', 'voda', 'ulje'].map(n => ({n, b:1}))), memo = new Map(), saved = new Set(S.recipes.map(r => r.mid)), GEN = /^(so|sol|soli|voda|vode|secer\w*|brasn\w*|ulj\w*|maslinov\w* ulj\w*)( |$)/;
  const run = (title, ing, act, id, im, a) => { const l = ing.split('\n').filter(x => x.trim() && !isHead(x)).map(x => parseLine(x).name); let ok = 0, real = 0, soon = 0, main = 0; const missing = []; l.forEach(n => { let h = memo.get(n); if (h === undefined) { h = pool.find(x => covers(x.n, n)) || null; memo.set(n, h); } if (h) { ok++; if (!h.b && !GEN.test(fold(n))) real++; if (h.soon) soon++; } else { missing.push(n.replace(/\(.*?\)/g, '').trim()); if (/^(meat|fish)$/.test(aisleOf(n))) main = 1; } }); return {title, act, id, im, a, ok, real, soon, total:l.length, missing, main}; };
  const res = BALKAN.map((b, i) => badText(b.title + ' ' + b.ingredients) || saved.has('bal:' + i) ? null : run(b.title, b.ingredients, 'bopen', i, smallImg(b.img), 'Balkan')).concat(SVIJET.map((x, i) => badText(x.e) || saved.has('uni:' + x.s) ? null : run(x.t, x.i, 'svopen', i, svImg(x), x.a)));
  return res.filter(x => x && !x.main && x.real > 1 && x.ok / x.total >= .4).sort((a, b) => (b.ok / b.total + (b.soon ? .15 : 0)) - (a.ok / a.total + (a.soon ? .15 : 0)) || a.missing.length - b.missing.length).slice(0, 12);
}
function cookReadyHTML() {
  const l = cookReady(); ui.crd = l; return l.length ? `<div class="sec">Gotovi recepti na bosanskom</div>${l.map((x, k) => `<div class="item" style="display:block"><div class="row"><div class="cth" data-bg="${esc(x.im)}"></div><div class="sp"><b>${esc(x.title)}</b><div class="muted" style="font-size:12px">${esc(x.a)}. Imaš ${x.ok} od ${x.total}${x.soon ? ', koristi ono što ističe' : ''}</div></div><button class="link" data-a="${x.act}" data-id="${x.id}">Otvori</button></div>${x.missing.length ? `<div class="chips">${x.missing.slice(0, 5).map(n => `<span class="chip">${esc(n)}</span>`).join('')}${x.missing.length > 5 ? '<span class="chip">…</span>' : ''}</div>` : '<div class="chips"><span class="chip">✓ Imaš sve</span></div>'}</div>`).join('')}` : '';
}

/* ---------- polja i slike ---------- */
document.addEventListener('input', e => { if (e.target.id === 'ovq') $('#ovl').innerHTML = ovenList(e.target.value); });
document.addEventListener('submit', e => { if (e.target.id === 'pastform') { e.preventDefault(); pasteGo($('#pastin').value); } if (e.target.id === 'rcform') { e.preventDefault(); receiptSheet($('#rcin').value); } });
document.addEventListener('change', async e => {
  const id = e.target.id; if (!/^ocr(rc|rec)$/.test(id) || !e.target.files[0]) return; const f = e.target.files[0];
  modal(`<h3>${id === 'ocrrc' ? 'Račun u zalihe' : 'Recept sa slike'}</h3><div class="spin" id="ocrmsg" role="status">Otvaram sliku…</div><button class="btn s" data-a="closem">Odustani</button>`); const m = $('#modal').firstChild, say = t => { if (m.isConnected && $('#ocrmsg')) $('#ocrmsg').textContent = t; };
  try { const t = await ocr(f, say); if (!m.isConnected) return; if (id === 'ocrrc') receiptSheet(t); else pasteGo(t); }
  catch { if (m.isConnected) modal(`<h3>Slika se ne može pročitati</h3><p class="muted hint">Prvi put treba internet da se skine čitač teksta. Provjeri mrežu i pokušaj ponovo.</p><button class="btn" data-a="${id === 'ocrrc' ? 'receipt' : 'pastask'}">Pokušaj ponovo</button>`); }
});
