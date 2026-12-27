'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP_V = 30; // isti broj kao u sw.js
const TEST = /[?&]test=1/.test(location.search); // testovi imaju svoju bazu
const uid = () => Math.random().toString(36).slice(2, 9);
const DAYS = ['Ponedjeljak','Utorak','Srijeda','Četvrtak','Petak','Subota','Nedjelja'];
const SLOTS = [['b','Doručak'],['l','Ručak'],['d','Večera']];
const CATS = [['POP','⭐ Popularno'],['NOVO','✨ Novo u svijetu'],['SVIJET','🌍 Svjetska kuhinja'],['BALKAN','🇧🇦 Balkan'],['Chicken','Piletina'],['BEEF','Govedina i teletina'],['Seafood','Riba'],['VEG','Vegetarijansko i vegansko'],['SALAD','Salate'],['Side','Prilozi'],['Starter','Predjela'],['Dessert','Slatko'],['MORE','Još iz svijeta']];
const PRESET_TAGS = ['Doručak','Ručak','Večera','Slatko','Brzo','Proteini','Vegan'];
const API = 'https://www.themealdb.com/api/json/v1/1/';
/* preporučeni popularni recepti iz TheMealDB (provjereno: bez govedine i teletine) */
const MEAL_IMG = 'https://www.themealdb.com/images/media/meals/';
const POP_MEALS = [["53491","Shopska Salad","bqx8mc1782684286.jpg"],["52982","Spaghetti alla Carbonara","llcbn01574260722.jpg"],["53191","Pad Thai","rg9ze01763479093.jpg"],["52796","Chicken Alfredo Primavera","syqypv1486981727.jpg"],["52945","Kung Pao Chicken","1525872624.jpg"],["52963","Shakshuka","g373701551450225.jpg"],["52773","Honey Teriyaki Salmon","xxyupu1468262513.jpg"],["52771","Spicy Arrabiata Penne","ustsqw1468250014.jpg"],["52854","Pancakes","rwuyqx1511383174.jpg"],["52855","Banana Pancakes","sywswr1511383814.jpg"],["52823","Salmon Prawn Risotto","xxrxux1503070723.jpg"],["53014","Pizza Express Margherita","x0lk931587671540.jpg"],["53011","Chicken Quinoa Greek Salad","k29viq1585565980.jpg"],["52795","Chicken Handi","wyxwsp1486979827.jpg"],["52908","Ratatouille","wrpwuu1511786491.jpg"],["53266","Falafel","u5e9qq1763795441.jpg"],["53151","Paella","9bl20p1763248192.jpg"],["52860","Chocolate Raspberry Brownies","yypvst1511386427.jpg"],["53575","Apple Pie","stnxzp1784835840.jpg"],["52852","Tuna Nicoise","yypwwq1511304979.jpg"],["52915","French Omelette","yvpuuy1511797244.jpg"],["52955","Egg Drop Soup","1529446137.jpg"],["52802","Fish pie","ysxwuq1487323065.jpg"]];
/* ugrađeni popularni recepti (tekst napisan za ovu aplikaciju; foto: Wikimedia Commons) */
const POPULAR = [{
  title:'San Sebastián cheesecake (baskijski)', cat:'Popularno', area:'Španija · jako popularan',
  img:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/San_Sebastian_Cheesecake.jpg/960px-San_Sebastian_Cheesecake.jpg',
  rec:{time:'55', mode:'pan', servings:'8', pan:{shape:'round', d:20, l:30, w:20}, tags:['Slatko'], src:'La Viña · foto: Wikimedia Commons, CC BY-SA 3.0', nut:{kcal:'520', p:'8', c:'26', f:'43'}},
  ingredients:'600 g krem sira (sobne temperature)\n180 g šećera\n4 jaja (sobne temperature)\n300 ml slatkog vrhnja (30–35% masti)\n20 g brašna\n1 žličica ekstrakta vanilije\nprstohvat soli',
  steps:'Zagrij pećnicu na 220 °C (gornje i donje grijanje). Kalup promjera 20 cm obloži s dva lista papira za pečenje tako da papir viri preko ruba; papir prije toga zgužvaj pa ga raširi da se lakše priljubi.\nU velikoj posudi izmiksaj krem sir i šećer dok ne bude potpuno glatko.\nDodaj jaja, jedno po jedno, i miksaj samo dok se ne sjedine.\nUlij vrhnje, dodaj vaniliju i sol pa promiješaj.\nProsij brašno preko smjese i kratko umiješaj, dok nema grudvica. Ne miksaj dugo da ne uđe puno zraka.\nSmjesu ulij u kalup i lagano udari kalupom o radnu površinu da izađu mjehurići.\nPeci 40–45 minuta, dok vrh ne postane tamno smeđ, gotovo zagorjen, a sredina ostane da se još lagano trese.\nOstavi da se hladi u kalupu najmanje 1 sat na sobnoj temperaturi (sredina će se malo slegnuti, to je normalno).\nStavi u frižider najmanje 4 sata, a najbolje preko noći. Služi hladno ili na sobnoj temperaturi.'
}];
const AISLES = [['produce','🥦','Voće i povrće'],['bakery','🍞','Pekara'],['meat','🥩','Meso i mesni proizvodi'],['fish','🐟','Riba i morski plodovi'],['dairy','🧀','Mliječno i jaja'],['frozen','🧊','Smrznuto'],['pasta','🍝','Tjestenina, riža i žitarice'],['legumes','🫘','Mahunarke'],['baking','🌾','Brašno, šećer i za kolače'],['spices','🧂','Začini i dodaci'],['oil','🫒','Ulje i ocat'],['spreads','🍯','Namazi i slatko'],['canned','🥫','Konzerve i umaci'],['nuts','🌰','Orašasti i suho voće'],['sweets','🍫','Slatkiši i grickalice'],['coffee','☕','Kafa i čaj'],['drinks','🥤','Pića'],['home','🧽','Čišćenje i kućanstvo'],['hygiene','🧴','Higijena i njega'],['baby','🍼','Za bebe'],['pets','🐾','Kućni ljubimci'],['other','🛒','Ostalo']];
/* Razvrstavanje namirnica (bosanski, hrvatski, srpski i slovenski nazivi).
   Gleda se najprije glavna riječ („đem“ u „đem od marelice“), bez obzira na kvačice.
   U spiskovima: poklapa se početak riječi, „!“ znači cijela riječ. */
const fold = s => String(s || '').toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'dj').replace(/\s+/g, ' ').trim();
const kw = list => new RegExp('(^|[^a-z])(' + fold(list).split('|').map(w => w.endsWith('!') ? w.slice(0, -1) + '($|[^a-z])' : w).join('|') + ')');
/* pravila za cijeli naziv, jača od glavne riječi */
const A_ALL = [
  ['meat', kw('čajna kobas|čajne kobas')],
  ['pets', kw('hrana za pse|hrana za psa|hrana za mačk|hrana za ptic|hrana za ribic|za pse!|za mačke!|pijesak za mačk|pesek za mačk|briketi za pse|whiskas|pedigree')],
  ['baby', kw('pelen|plenic|za bebe|za bebu|za dojenč|dječij|dječje|dječja|dječji|otroš|kašica|kašice|adaptirano mlijeko|aptamil|hipp!|bebiko|vlažne maramice za bebe')],
  ['home', kw('sunđer|sundjer|metla|džoger|četka za|prašak za|sapunica|krpa za|pralni|pralno|pralna|za čišćenje|za ciscenje|za pranje suđa|za posuđe|za posodo|za veš|za rublje|za pranje|za pod|za podove|za tla|za staklo|za wc|za kupatilo|za kamenac|limuntus|limunska kiselina|citronska kiselina|deterdž|detergent|omekšiv|mehčalec|izbjeljiv|belilo|domestos|cif!|ajax|fairy|čistilo|čistač|sredstvo|spužv|spuzv|gobic|gobica|krpa|krpe|vreć|vrec|vrečk|kese|kesa|folij|papir za pečenje|papir za peko|alu folij|papirnati ubrus|ubrus|kuhinjski papir|kuhinjske brisač|toaletni|toalet|wc!|baterij|svijeć|svijec|sijalic|žarulj|žarnic|osvježivač|osveževalec|šibice|upaljač|čačkalic|zobotrebc|slamk|tanjiri za|plastične čaše|salvete|salvet')],
  ['hygiene', kw('sapun|milo!|šampon|šampon|regenerator|balzam|gel za tuširanje|gel za prhanje|losion|krema za ruke|krema za lice|krema za tijelo|krema za sunce|krema za brijanje|pasta za zube|pasta za zob|zobna|četkic|cetkic|ščetk|dezodoran|deodorant|parfem|parfum|maramic|robčk|vata!|vatic|štapići za uši|britvic|žilet|zilet|uložak|ulošci|vložki|tampon|šminka|lak za nokte|flaster|obliži|lijek|zdravil|vitamin|aspirin|brufen|lekadol|andol|kozmetik')],
  ['frozen', kw('smrznut|zamrznut|zaleđen|zamrzn|zmrzn|globoko zamrz|sladoled|ledenice|pomfrit|riblji štapi|ribji štapi|frozen|ice cream')],
  ['sweets', kw('vanilice|vanilica!|medenja|paprenja')],
  ['spreads', kw('peanut butter|peanut-butter|linolad|linolet|krem namaz|čokoladni namaz|maslac od kikirik|maslac od orašast|arašidovo maslo|maslo iz arašid')],
  ['canned', kw('u konzervi|v konzervi|konzerv|u salamuri|ukiselj|vložen|vlozen|turšij|kiseli krastav|kiseli krastavc|kisele paprik|kisela paprika|kiselo zelje|kislo zelje|kisla repa|kisela repa|kiseli kupus|kiselog kupusa|sušeni paradajz u ulju|sok od paradajza|paradajz sok|pasta od paradajza|koncentrat paradajza|pire od paradajza|pelati|passata|pasata|paradižnikova mezga|paradižnikova omaka')],
  ['spices', kw('mljevena paprika|mljevene paprike|slatka paprika|slatke paprike|ljuta paprika|ljute paprike|crvena paprika u prahu|mljeveni papar|mljeveni crni|mljeveni cimet|bijeli luk u prahu|luk u prahu|česen v prahu')],
  ['baking', kw('prašak za pecivo|pecilni prašek|prašek za pecivo|soda bikarbona|jedilna soda|šećer u prahu|sladkor v prahu|mljevenih orah|mljevenog orah|čokolada za kuhanje|čokolada za kuhinje|jedilna čokolada')],
  ['coffee', kw('mljevena kafa|mljevena kava|mleta kava|instant kafa|kafa u zrnu|filteri za kafu|kapsule za kafu')],
  ['dairy', kw('mlijeko u prahu|mleko v prahu|kokosovo mlijeko za kafu')],
  ['produce', kw('limunov sok|limonin sok|sok od limuna|sok od pola limuna|sok od 1 limuna|sok limuna|korica limuna|limunova korica|limonina lupinica|jajčevec|jajčevci|jajcevec')]
];
const A_DRIED = kw('suh!|suha!|suhe!|suhi!|suho!|suhih!|suhog!|suhu!|sušen|susen|posušen|posusen');
/* pravila za glavnu riječ, redom */
const A_HEAD = [
  ['dairy', kw('mladi sir|kisela pavlaka|maja!|jogurtni|sirutk|skorup|basa!|kačkavalj|kackavalj|vurda|tučeno vrhnje|mlijek|mleko|mleka|mlečn|mliječn napitak|jogurt|vrhnj|smetan|pavlak|sir!|sira!|sirom!|sirni!|sirni namaz|sirček|kefir|ajran|surutk|šlag|puding|kajmak|skut')],
  ['spreads', kw('linolad|peanut|pindžur|pinđur|pekmez|bestilj|džemić|đemić|medena|namaz|pašteta|paštete|nutell|eurokrem|lino!|džem|đem|pekmez|marmelad|slatko!|med!|meda!|medu!|ajvar|pinđur|pinjur|ljutenic|humus|tahini|maslac od kikiriki|kikiriki maslac|arašidovo maslo|arašidov namaz|zaseka')],
  ['canned', kw('salća|salca|salsa|salša|turski umak|ljuti sos|čili sos|soja umak|župa!|čorba|ćorba|pelat|pasat|šalša|umak|sos!|sosa!|sosom!|omak|mezga|kečap|kecap|ketchup|majonez|senf|gorčic|hren!|tartar|dresing|preljev|zalivk|maslina|masline|maslinu|oliv!|olive|kapar|pire!|juha|juhu|supa!|supe!|temeljac|gotova juha|pesto|soja sos|sojin|sardin u|tuna u|fižol v|grah u konzervi|kukuruz šećerac u')],
  ['oil', kw('uje!|jesih|kvasin|oct!|ulje od|suncokretovo|repičino|bučino ulje|ghee|ulje|ulja!|ulju!|olje|olja!|ocat|octa!|kis!|kisa!|sirće|sirćet|balzamič|mast!|masti!|loj!')],
  ['coffee', kw('turska kafa|turska kava|kahva|kahv|crna kafa|mliječna kafa|čajna|kafa|kava|kafu|kavu|kahv|nescafe|espresso|kapučino|kapucino|cappuccino|čaj|čajevi|caj!|cikorij|inka!')],
  ['drinks', kw('džus|đus!|đusa!|juice|gazoza|šabeso|vinjak|pelinkovac|travaric|lozovač|medic|špricer|gazirana|kisela!|cedevit|sok!|soka!|sokovi|voda!|vode!|vodu!|mineralna|mineralne|mineralno|pivo|piva!|vino!|vina!|rakij|viski|vodka|votka|liker|džin!|gin!|rum!|konjak|šljivovic|žganj|coca|cola|kola!|fanta|sprite|pepsi|schweppes|cedevit|nektar|energetsk|sirup|limunad|boza|šerbe|napitak|napitek|pijač|piće|gazirano|smoothie|smuti|juice|beer|wine|water')],
  ['baking', kw('muka!|muke!|cukar|cuker|cukr|germa|gerna|kvasac|prah za|šlag krema|rum aroma|vanilin|brašn|brasn|moka!|moke!|šećer|secer|sladkor|kvasac|kvas!|germa|vanil|vanilin|gustin|škrob|želatin|zelatin|kakao|dekor za|mrvice za torte|fondan|marcipan|aroma za|rum aroma|keks mljeveni|mljeveni keks|kore za torte|podloga za tortu|pectin|pektin|flour|sugar|yeast|cocoa')],
  ['spices', kw('kare začin|đumbir mljeven|mljeveni|začinska|suhi začin|origano|bosiljak suhi|mirođija suha|vegetu|začinko|c vitamin za|sol!|soli!|so!|papar|biber|poper|začin|zacin|začimb|vegeta|kocka za|kocke za|bujon|cimet|klinčić|klinček|muškat|lovor|origano|majoran|timijan|kurkum|curry|kari!|đumbir u prahu|kumin|kim!|anis|kardamom|šafran|piment|sušeni peršun|persin v|vanilin šećer|salt|pepper|spice|cumin|cinnamon')],
  ['pasta', kw('mlinci|mlinac|polent|palent|granol|granule za doručak|knedl|krpic|flekic|trganc|taran|trahan|cornflakes|korn fleks|pahuljic|puding riža|ječmena|pšenic|heljdin|kukuruzno brašno za|žitne|čokapic|lino jastučić|jastučić|tjestenin|testenin|makaron|špaget|spaget|rezanc|rezanci|nudle|nudl|noodle|nokl|njoki|njok|tortelin|ravioli|lazanj|fidelin|tarhan|tagliatel|penne|fusilli|riž|riza|pirinač|pirinac|palent|žganc|kačamak|griz!|griza!|zdrob|krupic|kuskus|bulgur|kvinoj|quinoa|ječam|ječmen|ješprenj|heljd|ajdov|prosen|proso!|zob|ovsen|ovsene|pahulj|musli|müsli|muesli|granola|kornfleks|cornflakes|žitaric|kosmič|rice|pasta|oats')],
  ['legumes', kw('fažol|fazol|bažulj|grahor|mahunarke|grah|pasulj|prebranac|leć!|leća|leće|leću|leča!|leče!|slanutak|čičerik|leblebij|bob!|soja|sojine|fižol|fizol|beans|lentil|chickpea')],
  ['nuts', kw('macadamia|makadamij|makadam|pekan|brazilski orah|kašu|kasu|indijski|lješnjak|koštice|golice|bundevine koštice|datul|datul|smokve suhe|marelice suhe|kajsije suhe|brusnice suhe|voćni mix|studentska hrana|oraščić|trail mix|orah|orasi|oraha|oreh|badem|mandelj|mandlj|lješnja|lešni|kikiriki|arašid|pistacij|indijski orah|indijski orašč|kesten pire|suncokret|bučine|bundevine sjemenke|sezam|lan!|laneno|chia|čia|sjemenk|semen|grožđic|rozin|datulj|urme|suho voće|suhe šljive|nuts|almond')],
  ['sweets', kw('čokoladic|lilihip|lizaljk|gric|slatkiš|kroki|puslic|ledene kocke|napolitank|bajaderic|kremšnit|ruske kape|breskvice|vanilice|orasnice|šape|medenjak|paprenjak|kolutići|štangic|tortic|bananic|čoko|čokolad|bombon|keks|piškot|napolitank|vafl|žele!|gumeni|gumene|lizalic|lizik|čips|grickal|prigriz|slani štapi|slane palčk|smoki|flips|kokice|grisin|kolač|torta|torte!|tortic|biskvit|plazma|halva|rahat|ratluk|lokum|baklav|tufahij|hurmašic|krofnic|žvak|zvečil|pjenic|praline|mafin|muffin|rolad|štrudel|potic|bajader|kinder|milka|snickers|mars!|slatkiš|sladkarij|desert|chocolate|candy|cookie|chips|snack')],
  ['dairy', kw('jaj|maslac|maslaca|maslo!|masla!|puter|putar|margarin|mileram|mozzarella|mozarel|parmesan|parmezan|feta|gauda|gouda|edamer|ementaler|trapist|mascarpone|ricotta|brie|gorgonzol|egg|butter|cream|cheese|milk|yogurt|yoghurt|halloumi')],
  ['fish', kw('inćun|sardel|plava riba|girice|girica|skuša|kapesante|rak!|rakov|riba|ribe|ribu|ribic|ribji|riblj|losos|tunj|tuna|skuš|oslić|škamp|skamp|kozic|lignj|hobotnic|dagnj|školjk|sardin|srdel|inćun|brancin|orada|pastrmk|postrv|šaran|som!|bakalar|salmon|shrimp|prawn|fish')],
  ['meat', kw('mortadel|kare!|vratin|bubrez|tripe|škembić|škembe|džigaric|čevap|ćevapčić|sarmice od mesa|pršut|špek|spek|mesni narezak|narezak|čajna kobasica|parizer|sudžukic|pljeskavic|pileć|pilet|pile!|piščan|puret|pureć|puran|patka|patke|patk|ćurk|ćuret|junet|junetin|govedin|goveđ|govej|govedje|teletin|teleć|telet|svinjet|svinjsk|svinjin|jagnjet|janjet|jagnječ|ovčetin|ovčj|divljač|divjač|zec!|zecji|odrezak|odresci|zrezek|zrezk|šnicl|biftek|ramstek|rebr|batak|batac|zabatak|krilc|perutni|stegn|bedr|prsa!|prsi!|but!|vrat!|plećk|plečk|jetric|jetra|džigeric|file!|fileti|šunk|slanin|panceta|pršut|salam|kulen|kobasic|klobas|sudžuk|suđuk|hrenovk|viršl|ćevap|pljeskavic|ćuft|čvarc|ocvirk|pastrma|burger|meso|mesa|mesn|mljeveno|mleto|mleti|dimljen|prekajen|chicken|beef|pork|bacon|turkey|lamb|mince|sausage|ham!')],
  ['bakery', kw('vekna|veknic|pinca|lepina|lepine|đevrek|djevrek|simit|perec|pereci|kroasan|kajzerica|kajzaric|štrudl|savijač|pita od|gibanic|kruh|hljeb|hleb|hlebec|peciv|kifl|kiflic|somun|lepinj|tortilj|baget|pogač|jufk|kore!|kore za|kora za|vlečeno|listnato|burek|sirnic|zeljanic|pita!|pite!|krof|kroasan|croissant|toast|tost|dvopek|prezle|prezli|drobtin|mrvic|žemlj|zemlja!|zemič|štručk|bombet|rogljič|prepečen|perec|pletenic|buhtl|fritul|sendvič|bread|bun!|buns!|wrap|tortilla')],
  ['produce', kw('pomidor|pomidore|pomodor|poma!|pome!|kumpir|krtol|kapul|karota|karote|biži|bižo|cukin|kuruza|črešnj|čresnj|zerdelij|zerdelije|šliv|praske|praska|karpuz|bostan|dinje|kajsije|šipurak|oskoruš|mušmul|ogrozd|bazga|kopriv|loboda|zelje|štir|korab|rotkvica|ljutka|babura|šilja|roga paprika|đurđevak|krastavac|krstavac|lubenič|smokva|kruška|jabučic|jabuk|jabolk|krušk|hrušk|šljiv|sliv|marelic|kajsij|breskv|breskev|nektarin|višnj|trešnj|češnj|grožđ|grozdj|jagod|borovnic|malin|kupin|robid|ribizl|ribez|brusnic|aronij|dunj|kutin|smokv|nar!|šipak|lubenic|dinj|ananas|mango|kivi|banan|limun|limon|limet|naranč|narandž|pomorand|pomaranč|mandarin|klementin|grejp|avokad|kesten|datula|voće|voća|sadje|povrće|povrća|zelenjav|brokul|mrkv|korenj|šargarep|luk|čebul|češnjak|česen|česn|praziluk|poriluk|por!|vlasac|drobnjak|paradajz|paradaiz|paradižnik|rajčic|krastav|kumar|paprik|feferon|krompir|krumpir|batat|salat|solat|rukol|matovilac|motovilec|radič|endivij|špinat|špinač|spanać|spanać|blitv|blitev|raštik|tikv|tikvic|buč|bundev|patlidžan|jajčevec|gljiv|gob!|gobe|šampinjon|vrganj|bukovač|celer|zelen|kupus|zelje|zelj|ohrovt|kelj|keleraba|koleraba|karfiol|cvjetač|cvetač|prokulic|brstič|špargl|artičok|rotkv|redkv|cvekl|cikl|pesa!|repa!|mahun|boranij|stročji|grašak|kukuruz|koruz|đumbir|ingver|peršun|peteršilj|mirođij|kopar|menta|metvic|nana!|bosiljak|bazilik|ružmarin|rožmarin|broccoli|carrot|onion|garlic|tomato|cucumber|potato|lettuce|spinach|zucchini|courgette|mushroom|lemon|apple|orange|berry|berries|avocado|ginger|parsley|basil|celery|cabbage|coriander|cilantro|chilli|chili|kale|pear')]
];
const A_SPLIT = / (?:od|sa|s|z|za|u|v|na|bez|brez|i|in|iz|po) /;
const headOf = n => n.split(A_SPLIT)[0];
const matchHead = t => { for (const [to, re] of A_HEAD) if (re.test(t)) return to; return null; };
const validAisle = a => AISLES.some(x => x[0] === a);
function aisleOf(name) {
  const raw = String(name || '').toLowerCase().trim(), own = S && S.learned && S.learned[raw]; if (own && validAisle(own)) return own; // ono što si ručno ispravio ima prednost
  const n = fold(raw);
  for (const [to, re] of A_ALL) if (re.test(n)) return to;
  if (A_DRIED.test(n)) {
    const h = matchHead(headOf(n.replace(/(^| )(suh\w*|susen\w*|posusen\w*)(?= |$)/g, '').trim()));
    return !h || h === 'produce' ? 'nuts' : h; // suho meso ostaje meso, suhe šljive idu u suho voće
  }
  return matchHead(headOf(n)) || matchHead(n) || 'other';
}
function learnAisle(name, a) { S.learned = S.learned || {}; S.learned[String(name).toLowerCase().trim()] = a; }

/* ---------- pohrana (IndexedDB) ---------- */
let dbp;
const idb = () => dbp = dbp || new Promise((ok, no) => {
  const r = indexedDB.open(TEST ? 'recepti-test' : 'recepti', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { try { r.result.close(); } catch {} dbp = null; }; ok(r.result); }; r.onerror = () => no(r.error);
}).catch(e => { dbp = null; throw e; });
// iPhone zna prekinuti vezu s bazom dok je aplikacija u pozadini: tada se otvori nova veza i pokuša ponovo
async function dbTry(fn) { for (let i = 0; ; i++) { try { return await fn(await idb()); } catch (e) { dbp = null; if (i >= 2) throw e; await new Promise(ok => setTimeout(ok, 150 * (i + 1))); } } }
const dbTx = (mode, fn) => dbTry(db => new Promise((ok, no) => { const t = db.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error('baza')); }));
const DB = {
  get: k => dbTx('readonly', s => s.get(k)),
  set: (k, v) => dbTx('readwrite', s => s.put(v, k)),
  del: k => dbTx('readwrite', s => s.delete(k))
};
let S = {recipes:[], shop:[], plan:{}};
let saveT;
/* Dok se podaci ne učitaju (ui.ready), ništa se ne upisuje: prazna aplikacija ne smije prepisati spremljene podatke. */
function save() { if (!ui.ready) return; if (syOn()) { SY.dirty = true; SY.rev = (SY.rev || 0) + 1; DB.set('sync', SY).catch(() => {}); } clearTimeout(saveT); saveT = setTimeout(flush, 120); }
function flush() {
  clearTimeout(saveT); saveT = 0; if (!ui.ready) return Promise.resolve();
  return DB.set('state', S).then(() => { ui.saveBad = false; if (syOn() && SY.dirty) syncSoon(); }).catch(() => { if (!ui.saveBad) toast('Spremanje nije uspjelo. Provjeri ima li na telefonu slobodnog mjesta.'); ui.saveBad = true; });
}
function saveDraft() { if (ui.ready && ui.view === 'edit' && ui.draft) { readForm(); DB.set('draft', ui.draft).catch(() => {}); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flush(); saveDraft(); } else { if (ui.wakeOn && !ui.wake) wakeReq(); syncNow(); } });
addEventListener('pagehide', () => { if (saveT) flush(); saveDraft(); });

/* ---------- automatske kopije na telefonu ----------
   Jednom dnevno i prije svake velike zamjene podataka; čuva se zadnjih nekoliko. */
const hasData = s => !!(s && ((s.recipes || []).length || (s.shop || []).length || (s.stock || []).length));
async function snapshot(why) {
  if (!hasData(S)) return;
  const list = (await DB.get('snaps')) || [], t = Date.now(), k = 'snap:' + t;
  await DB.set(k, S);
  list.unshift({k, t, why, n:S.recipes.length, z:S.stock.length});
  const size = JSON.stringify(S).length, keep = size > 3e7 ? 2 : 5, gone = list.splice(keep);
  await DB.set('snaps', list); for (const x of gone) await DB.del(x.k);
}
async function dailySnap() {
  try { const l = (await DB.get('snaps')) || []; if (!l.some(x => dkey(new Date(x.t)) === dkey(new Date()))) await snapshot('dnevna'); } catch {}
}
async function snapSheet() {
  let l = []; try { l = (await DB.get('snaps')) || []; } catch {}
  modal(`<h3>Automatske kopije</h3><p class="muted hint">Aplikacija jednom dnevno sačuva kopiju na ovom telefonu. Ako nešto slučajno obrišeš, vrati starije stanje. Ovo ne štiti ako izgubiš telefon: za to spremi kopiju u iCloud Drive.</p>` +
    (l.map(x => { const d = new Date(x.t); return `<button class="item" data-a="snapback" data-id="${esc(x.k)}"><span class="tx sp"><b>${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}. u ${d.toLocaleTimeString('bs', {hour:'2-digit', minute:'2-digit'})}</b><small class="muted sub">${recN(x.n)}, ${x.z} u zalihama${x.why === 'dnevna' ? '' : ' (' + esc(x.why) + ')'}</small></span><span class="muted">Vrati</span></button>`; }).join('') || '<p class="muted">Prva kopija nastaje danas, čim aplikacija malo odstoji otvorena.</p>') + '<button class="btn s" data-a="settings">‹ Postavke</button>');
}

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
  const r = await fetchT(`${SY.url}/rest/v1/sync?id=eq.${encodeURIComponent(SY.code)}&select=data,updated_at`, {headers:syH()}, 20000);
  if (!r.ok) throw new Error(r.status); return (await r.json())[0] || null;
}
/* Upis u oblak. „seen“ je vrijeme verzije koju smo upravo vidjeli: ako je drugi telefon u međuvremenu nešto upisao,
   upis se odbija (vraća false) i spajanje se ponavlja, pa ničija izmjena ne nestaje. */
async function syPush(seen) {
  const t = new Date().toISOString(), rev = SY.rev || 0, marks = syMarks(S), body = JSON.stringify({id:SY.code, data:S, updated_at:t});
  if (seen) {
    const r = await fetchT(`${SY.url}/rest/v1/sync?id=eq.${encodeURIComponent(SY.code)}&updated_at=eq.${encodeURIComponent(seen)}&select=updated_at`, {method:'PATCH', headers:{...syH(), Prefer:'return=representation'}, body}, 30000);
    if (!r.ok) throw new Error(r.status); if (!(await r.json()).length) return false;
  } else {
    const r = await fetchT(`${SY.url}/rest/v1/sync?on_conflict=id`, {method:'POST', headers:{...syH(), Prefer:'resolution=merge-duplicates,return=minimal'}, body}, 30000);
    if (!r.ok) throw new Error(r.status);
  }
  SY.last = t; SY.dirty = (SY.rev || 0) !== rev; // ono što je promijenjeno tokom slanja ide u sljedećem krugu
  await DB.set('syncbase', marks); await DB.set('sync', SY); if (SY.dirty) syncSoon(); return true;
}
/* Trostrano spajanje: uporedi oba stanja s onim koje je bilo pri zadnjoj sinhronizaciji. */
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v);
function hsh(v) { const s = canon(v); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 + c | 0; } return s.length + '.' + (a >>> 0).toString(36) + (b >>> 0).toString(36); }
const SY_LISTS = ['recipes', 'shop', 'stock', 'templates'], SY_MAPS = ['learned', 'codes', 'tr', 'prefs'];
const planFlat = p => { const o = {}; Object.keys(p || {}).forEach(d => Object.keys(p[d] || {}).forEach(s => { if (p[d][s]) o[d + '|' + s] = p[d][s]; })); return o; };
const syFlat = s => { const o = {plan:planFlat(s.plan)}; SY_LISTS.forEach(k => { o[k] = {}; (s[k] || []).forEach(x => { if (x && x.id) o[k][x.id] = x; }); }); SY_MAPS.forEach(k => { o[k] = s[k] || {}; }); return o; };
function syMarks(s) { const f = syFlat(s), o = {}; for (const k in f) { o[k] = {}; for (const id in f[k]) o[k][id] = hsh(f[k][id]); } return o; }
function syMerge(base, loc, rem) {
  const L = syFlat(loc), R = syFlat(rem), out = normalize({...rem, ...loc});
  const pick = (k, id) => {
    const l = L[k][id], r = R[k][id], b = base && base[k] ? base[k][id] : undefined;
    if (l === undefined && r === undefined) return undefined;
    const hl = l === undefined ? undefined : hsh(l), hr = r === undefined ? undefined : hsh(r);
    if (hl === hr || hr === b) return l; if (hl === b) return r;
    return l === undefined ? r : l; // promijenjeno na oba: izmjena je jača od brisanja, inače vrijedi ovaj telefon
  };
  SY_LISTS.forEach(k => { const ids = [...new Set([...Object.keys(L[k]), ...Object.keys(R[k])])], seen = new Map(ids.map(id => [id, pick(k, id)]));
    const order = [...(loc[k] || []).map(x => x.id), ...(rem[k] || []).map(x => x.id).filter(id => !L[k][id])]; out[k] = [...new Set(order)].map(id => seen.get(id)).filter(Boolean); });
  const both = (l, r) => Array.isArray(l) && Array.isArray(r) ? [...new Set([...l, ...r])] : l && r && typeof l === 'object' && typeof r === 'object' && !Array.isArray(l) ? {...r, ...l} : l;
  SY_MAPS.forEach(k => { out[k] = {}; new Set([...Object.keys(L[k]), ...Object.keys(R[k])]).forEach(id => { let v = pick(k, id); if (v !== undefined && k === 'prefs') v = both(v, R[k][id] === undefined ? v : R[k][id]); if (v !== undefined) out[k][id] = v; }); });
  out.plan = {}; new Set([...Object.keys(L.plan), ...Object.keys(R.plan)]).forEach(id => { const v = pick('plan', id); if (v !== undefined) { const [d, s] = id.split('|'); (out.plan[d] = out.plan[d] || {})[s] = v; } });
  return out;
}
async function syTake(s, at) { S = s; SY.last = at; SY.dirty = false; await DB.set('state', S); await DB.set('syncbase', syMarks(S)); await DB.set('sync', SY); renderKeep(); }
function syncSoon() { clearTimeout(syT); syT = setTimeout(() => syncNow(), 4000); }
function syStatus(t) { const el = $('#systatus'); if (el) el.textContent = t; }
async function syncNow() {
  if (!syOn() || ui.syncing || ui.view === 'edit') return;
  if (!ui.ready || ui.syAsk || !navigator.onLine) return;
  ui.syncing = true; syStatus('Sinhroniziram…');
  try {
    for (let i = 0; i < 4; i++) {
      const rem = await syPull(); if (!syOn()) { ui.syncing = false; return; }
      if (!rem) { await syPush(); break; }
      const changed = Date.parse(rem.updated_at) !== (SY.last ? Date.parse(SY.last) : -1);
      if (!changed) { if (!SY.dirty || await syPush(rem.updated_at)) break; continue; }
      if (!SY.dirty || !hasData(S)) { await syTake(normalize(rem.data), rem.updated_at); break; }
      const base = await DB.get('syncbase');
      if (!base) { ui.syncing = false; syConflict(); return; }
      const m = syMerge(base, S, normalize(rem.data)); S = m; await flush(); renderKeep();
      if (await syPush(rem.updated_at)) break;
    }
    SY.at = Date.now(); await DB.set('sync', SY); syStatus('Sinhronizirano ' + new Date().toLocaleTimeString('bs', {hour:'2-digit', minute:'2-digit'}));
  } catch { syStatus('Sinhronizacija nije uspjela (provjeri internet i podatke)'); }
  ui.syncing = false;
}
function syConflict() {
  modal(`<h3>Podaci se razlikuju</h3><p class="muted hint">U oblaku ima drugačijih podataka nego na ovom telefonu. Spajanje zadržava sve s oba uređaja. Od sada se izmjene spajaju same, bez ovog pitanja.</p>
  <button class="btn" style="margin-top:0" data-a="symerge">Spoji oboje</button><button class="btn s" data-a="symine">Zadrži samo ovaj telefon</button><button class="btn s" data-a="sytheirs">Uzmi samo iz oblaka</button>`);
}
function normalize(s) {
  s = s && typeof s === 'object' ? s : {};
  const o = {stock:Array.isArray(s.stock) ? s.stock : [], recipes:Array.isArray(s.recipes) ? s.recipes : [], shop:Array.isArray(s.shop) ? s.shop : [], plan:s.plan && typeof s.plan === 'object' ? s.plan : {},
    tr:s.tr && typeof s.tr === 'object' ? s.tr : {}, pantry:Array.isArray(s.pantry) ? s.pantry : [], templates:Array.isArray(s.templates) ? s.templates : [], prefs:s.prefs && typeof s.prefs === 'object' ? s.prefs : {}};
  ['stock', 'recipes', 'shop', 'templates'].forEach(k => { o[k] = o[k].filter(x => x && typeof x === 'object' && x.id); }); o.recipes.forEach(r => { r.title = String(r.title || 'Bez naziva'); }); o.stock = o.stock.filter(i => i.name);
  o.learned = s.learned && typeof s.learned === 'object' ? s.learned : {};
  o.codes = s.codes && typeof s.codes === 'object' ? s.codes : {}; // barkod -> naziv i količina
  o.aisleV = s.aisleV || 0;
  if (o.pantry.length) { o.pantry.forEach(n => o.stock.push({id:uid(), name:n, exp:'', added:''})); o.pantry = []; } // bivši špajz ide u zalihe
  if (o.aisleV < 7) { o.aisleV = 7; [o.shop, o.stock].forEach(l => l.forEach(i => { if (i.name) i.aisle = o.learned[i.name.toLowerCase().trim()] || aisleOf(i.name); })); }
  o.shop = o.shop.map(i => {
    if (i.name !== undefined) return i;
    const p = parseLine(i.text || ''); const b = p.qty != null ? toBase(p, 1) : null;
    return {id:i.id || uid(), name:p.name, qty:b ? b.q : null, unit:b ? b.u : '', aisle:aisleOf(p.name), done:!!i.done, from:i.from ? [i.from] : []};
  });
  return o;
}

/* ---------- stanje UI ---------- */
const ui = {extra:[], tab:'recipes', view:null, id:null, q:'', filter:'all', sel:new Set(), tg:null, week:0, cat:'POP', draft:null, dm:null, timers:[], wake:null, wakeOn:false};
const cache = {};

/* ---------- pomoćne ---------- */
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, Math.max(2400, t.length * 65)); }
const behind = on => ['#main', '#tabs', '#timers'].forEach(q => { const e = $(q); if (e) e.inert = on; });
function modal(html) {
  scanStop(); voiceStop(); if (ui.ask) { const f = ui.ask; ui.ask = null; f(null); }
  const m = $('#modal'), old = !m.hidden && m.querySelector('.sheet'), was = old && old.querySelector('h3'), at = old ? old.scrollTop : 0;
  if (!old) ui.focus = document.activeElement;
  m.innerHTML = `<div class="sheet${old ? ' still' : ''}" tabindex="-1">${html}</div>`; m.hidden = false; behind(true); document.documentElement.classList.add('lock');
  const s = m.firstChild, h = s.querySelector('h3'); wire(s); m.setAttribute('aria-label', h ? h.textContent : 'Prozor');
  if (was && h && was.textContent === h.textContent) s.scrollTop = at; // isti prozor ostaje na istom mjestu
  s.focus({preventScroll:true});
}
function closeModal() {
  scanStop(); voiceStop(); const m = $('#modal'); if (m.hidden) return; m.hidden = true; m.innerHTML = ''; behind(false); document.documentElement.classList.remove('lock');
  if (ui.ask) { const f = ui.ask; ui.ask = null; f(null); }
  const f = ui.focus; ui.focus = null; if (f && f.isConnected && f !== document.body) f.focus({preventScroll:true});
}
/* pitanje u izgledu aplikacije; vraća true/upisani tekst ili null kad se odustane */
function ask(title, text, {ok = 'U redu', no = 'Odustani', danger, input, value = ''} = {}) {
  modal(`<h3>${esc(title)}</h3>${text ? `<p class="muted hint">${esc(text)}</p>` : ''}<form id="askform">${input ? `<div class="field"><label for="askin">${esc(input)}</label><input id="askin" value="${esc(value)}" autocomplete="off"></div>` : ''}<button class="btn${danger ? ' danger' : ''}" type="button" data-a="askok">${esc(ok)}</button></form><button class="btn s" data-a="closem">${esc(no)}</button>`);
  if (input) $('#askin').focus();
  return new Promise(done => { ui.ask = done; });
}
function askDone(v) { const f = ui.ask; ui.ask = null; closeModal(); if (f) f(v || null); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (!$('#drawer').hidden) closeDrawer(); else if (ui.view && ui.view !== 'edit') goBack(); }
});
const cssUrl = u => esc(String(u).replace(/['"()\\\s]/g, c => c === "'" ? '%27' : encodeURIComponent(c).replace('(', '%28').replace(')', '%29')));
const img = u => u ? `style="background-image:url('${cssUrl(u)}')"` : '';
const smallImg = u => u ? String(u).replace(/\/(1280|960)px-/, '/500px-') : u; // za male kartice ne treba puna slika
/* ---------- male slike ----------
   Recept čuva veliku sliku; liste koriste umanjenu, pa se telefon ne muči s desetinama velikih slika. */
const TH = new Map(); let thQ = [], thBusy = false, thT;
const thKey = s => s.length + s.slice(-20) + s.substr(s.length >> 1, 12);
function thumb(r) {
  const s = r && r.img; if (!s) return ''; if (!s.startsWith('data:')) return img(smallImg(s));
  const t = TH.get(r.id); if (t && t.k === thKey(s)) return `style="background-image:url('${t.u}')"`;
  if (!thQ.includes(r.id)) thQ.push(r.id); clearTimeout(thT); thT = setTimeout(thWork, 30); return `data-th="${esc(r.id)}"`;
}
async function thWork() {
  if (thBusy) return; thBusy = true; let n = 0;
  while (thQ.length) {
    const id = thQ.shift(), r = recipe(id); if (!r || !r.img) continue;
    try {
      const im = new Image(); im.src = r.img; await im.decode(); const k = Math.min(1, 480 / Math.min(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8)); c.width = 0; if (!b) throw 0; const old = TH.get(id); TH.set(id, {k:thKey(r.img), b:await b.arrayBuffer(), u:URL.createObjectURL(b)}); if (old) URL.revokeObjectURL(old.u); n++;
      document.querySelectorAll(`[data-th="${CSS.escape(id)}"]`).forEach(e => { e.style.backgroundImage = `url('${TH.get(id).u}')`; e.removeAttribute('data-th'); });
    } catch { document.querySelectorAll(`[data-th="${CSS.escape(id)}"]`).forEach(e => { e.style.backgroundImage = `url('${r.img}')`; }); }
  }
  thBusy = false; if (n) DB.set('thumbs', [...TH].filter(([id]) => recipe(id)).map(([id, t]) => [id, t.k, t.b])).catch(() => {});
}
async function thumbLoad() { try { ((await DB.get('thumbs')) || []).forEach(([id, k, b]) => TH.set(id, {k, b, u:URL.createObjectURL(new Blob([b], {type:'image/jpeg'}))})); } catch {} }
const recipe = id => S.recipes.find(r => r.id === id);
const lines = r => (r.ingredients || '').split('\n').map(s => s.trim()).filter(Boolean);
const isHead = s => /^#/.test(s) || /:$/.test(s);
const headText = s => s.replace(/^#+\s*/, '').replace(/:$/, '');
function dkey(d) { return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function weekStart(off) { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; }
function fetchT(u, o = {}, ms = 12000) { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms); return fetch(u, {...o, signal:ac.signal}).finally(() => clearTimeout(tm)); }
async function viaJina(u) { // rezerva ako mreža blokira izravan pristup
  const r = await fetchT('https://r.jina.ai/' + u, {headers:{Accept:'application/json'}}, 15000);
  if (!r.ok) throw new Error('rezerva ' + r.status); const j = await r.json(); return JSON.parse(j.data.content);
}
async function getJSON(u, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    try { const r = await fetchT(u, {}, 9000); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { last = e; if (i < tries - 1) await new Promise(ok => setTimeout(ok, 500)); }
  }
  if (u.startsWith(API)) { try { return await viaJina(u); } catch (e) { last = last || e; } }
  throw last;
}
const LS = {
  get(k) { try { const o = JSON.parse(localStorage.getItem(k)); return o && Date.now() - o.t < 432e5 ? o.v : null; } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify({t:Date.now(), v})); } catch {} }
};
/* bez govedine i teletine u „Otkrij“ */
const BEEF_RE = /beef|veal|brisket|oxtail|calf\b/i;
const PORK_RE = /pork|bacon|carnitas|nduja|speck\b|mortadella|\bham\b|gammon|pancetta|prosciutto|chorizo|salami|lard\b|pepperoni|guanciale|sausage|hot dog|spare ?ribs?/i;
const showBeef = () => S.prefs.beef !== false, showPork = () => S.prefs.pork === true;
const badText = t => (!showBeef() && BEEF_RE.test(t || '')) || (!showPork() && PORK_RE.test(t || ''));
// ugrađeni spisakovi recepata iz TheMealDB (provjereno pregledom sastojaka), pa filter radi odmah i bez interneta; dopunjavaju se u pozadini
const BEEF_SEED = '52770,52781,52803,52804,52810,52812,52824,52826,52827,52834,52844,52873,52874,52876,52878,52881,52903,52904,52927,52930,52935,52938,52941,52943,52947,52950,52952,52979,52992,52996,52997,52998,53000,53006,53013,53017,53018,53021,53029,53031,53042,53052,53053,53055,53056,53057,53058,53060,53063,53068,53069,53070,53071,53095,53096,53098,53099,53109,53112,53125,53126,53133,53134,53135,53140,53141,53146,53193,53199,53211,53217,53229,53238,53251,53281,53299,53300,53301,53311,53317,53319,53326,53328,53329,53332,53334,53335,53343,53350,53359,53366,53370,53412,53421,53443,53446,53447,53457,53463,53469,53470,53482,53488,53489,53511,53517,53520,53526,53533,53539,53545'.split(',');
const PORK_SEED = '52780,52783,52803,52822,52826,52828,52832,52840,52844,52847,52848,52875,52878,52885,52895,52896,52904,52906,52913,52925,52926,52934,52939,52948,52949,52954,52965,52980,52981,52982,52987,52994,52995,52999,53018,53021,53032,53034,53035,53036,53037,53044,53055,53058,53063,53073,53081,53086,53102,53106,53124,53133,53136,53143,53145,53146,53149,53151,53152,53154,53156,53157,53159,53161,53166,53167,53168,53176,53177,53179,53181,53183,53184,53185,53188,53190,53197,53203,53227,53235,53237,53242,53294,53300,53301,53302,53306,53315,53317,53318,53319,53330,53336,53343,53361,53368,53373,53388,53389,53416,53418,53427,53432,53444,53455,53463,53464,53467,53468,53482,53496,53499,53502,53514,53518,53528,53547,53549,53553,53554'.split(',');
async function refreshBlocked() {
  const get = async (re, cat) => {
    const ids = new Set();
    try {
      const names = (await getJSON(API + 'list.php?i=list', 1)).meals.map(m => m.strIngredient).filter(n => re.test(n) && !/tomato/i.test(n));
      await Promise.all(names.map(async n => { try { ((await getJSON(API + 'filter.php?i=' + encodeURIComponent(n.replace(/ /g, '_')), 1)).meals || []).forEach(m => ids.add(m.idMeal)); } catch {} }));
      try { ((await getJSON(API + 'filter.php?c=' + cat, 1)).meals || []).forEach(m => ids.add(m.idMeal)); } catch {}
    } catch {}
    return ids;
  };
  const [b, p] = [await get(BEEF_RE, 'Beef'), await get(PORK_RE, 'Pork')];
  if (b.size || p.size) { b.forEach(i => ui.bB.add(i)); p.forEach(i => ui.bP.add(i)); try { localStorage.setItem('blk3', JSON.stringify({t:Date.now(), b:[...ui.bB], p:[...ui.bP]})); } catch {} }
}
async function ensureBlocked() {
  if (ui.bB) return;
  ui.bB = new Set(BEEF_SEED); ui.bP = new Set(PORK_SEED);
  let fresh = false;
  try { const c = JSON.parse(localStorage.getItem('blk3') || 'null'); if (c) { (c.b || []).forEach(i => ui.bB.add(i)); (c.p || []).forEach(i => ui.bP.add(i)); fresh = Date.now() - c.t < 6048e5; } } catch {}
  if (!fresh) refreshBlocked();
}
const okMeal = (id, title) => !(!showBeef() && ui.bB && ui.bB.has(id)) && !(!showPork() && ui.bP && ui.bP.has(id)) && !(ui.hide && ui.hide.has(id)) && !badText(title);
const hasBV = names => names.some(n => badText(n) && !/tomato/i.test(n));
const filterNote = () => { const x = [!showBeef() && 'govedine i teletine', !showPork() && 'svinjetine']; const e = x.filter(Boolean); return e.length ? 'bez ' + e.join(' i ') : 'svi recepti'; };
const planEntry = v => !v ? null : typeof v === 'string' ? {id:v, f:1} : v;
const dec = s => { const t = document.createElement('textarea'); t.innerHTML = String(s ?? ''); return t.value.replace(/<[^>]+>/g, '').trim(); };

/* ---------- parsiranje sastojaka ---------- */
const FR = {'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3};
const UNITS = {'kašika':'žlica','kašike':'žlica','kašiku':'žlica','kašičica':'žličica','kašičice':'žličica','kašičicu':'žličica','šoljica':'šalica','šoljice':'šalica',tbs:'žlica',tbsps:'žlica',tablespoon:'žlica',tablespoons:'žlica',tsps:'žličica',teaspoon:'žličica',teaspoons:'žličica',ounce:'oz',ounces:'oz',ozs:'oz',lbs:'lb',pound:'lb',pounds:'lb',g:'g',gr:'g',kg:'kg',dag:'dag',ml:'ml',dl:'dl',cl:'cl',l:'l','žlica':'žlica','žlice':'žlica','žlicu':'žlica','žl':'žlica','žličica':'žličica','žličice':'žličica','žličicu':'žličica','žlč':'žličica',kom:'kom',komad:'kom',komada:'kom','šalica':'šalica','šalice':'šalica','šolja':'šalica','šolje':'šalica',cup:'šalica',cups:'šalica',tbsp:'žlica',tsp:'žličica',oz:'oz',lb:'lb',prstohvat:'prstohvat',pinch:'prstohvat',pk:'pk','režanj':'režanj','režnja':'režanj','režnjeva':'režanj',glavica:'glavica',glavice:'glavica'};
const num = s => parseFloat(String(s).replace(',', '.'));
/* oblici riječi uz broj: 1 žlica, 2 žlice, 5 žlica (i za količine nakon promjene porcija) */
const DECL = ['žlica žlice žlica', 'kašika kašike kašika', 'žličica žličice žličica', 'kašičica kašičice kašičica', 'šalica šalice šalica', 'šolja šolje šolja', 'šoljica šoljice šoljica', 'čaša čaše čaša', 'kesica kesice kesica', 'vrećica vrećice vrećica', 'glavica glavice glavica',
  'konzerva konzerve konzervi', 'limenka limenke limenki', 'kriška kriške kriški', 'šnita šnite šnita', 'tegla tegle tegli', 'flaša flaše flaša', 'boca boce boca', 'kutija kutije kutija', 'šaka šake šaka', 'veza veze veza', 'vezica vezice vezica', 'kocka kocke kocki',
  'paket paketa paketa', 'paketić paketića paketića', 'češanj češnja češnjeva', 'čen čena čenova', 'režanj režnja režnjeva', 'list lista listova', 'prstohvat prstohvata prstohvata', 'komad komada komada', 'grančica grančice grančica', 'stabljika stabljike stabljika'].map(x => x.split(' '));
const DECL_OF = new Map(); DECL.forEach(d => d.forEach(w => DECL_OF.set(w, d)));
[['kriška', 'šnita'], ['flaša', 'boca'], ['kesica', 'vrećica'], ['veza', 'vezica'], ['paket', 'paketić'], ['češanj', 'čen'], ['čaša'], ['konzerva'], ['limenka'], ['tegla'], ['kutija'], ['šaka'], ['kocka'], ['list'], ['grančica'], ['stabljika']].forEach(g => g.forEach(b => DECL_OF.get(b).forEach(w => { UNITS[w] = g[0]; })));
Object.assign(UNITS, {'kriške':'kriška', 'šaku':'šaka', 'čašu':'čaša', 'kesicu':'kesica', 'vrećicu':'kesica', 'konzervu':'konzerva', 'teglu':'tegla', 'flašu':'flaša', 'kutiju':'kutija', 'češnjeva':'češanj', clove:'češanj', cloves:'češanj', 'prstohvata':'prstohvat', 'šoljica':'šalica', 'šolju':'šalica', 'šalicu':'šalica', dkg:'dag', deka:'dag', kila:'kg', kile:'kg', kilo:'kg', litar:'l', litra:'l', litre:'l', 'šalicâ':'šalica'});
function unitForm(w, q) {
  const d = DECL_OF.get(String(w || '').toLowerCase()); if (!d) return w;
  if (Math.abs(q - Math.round(q)) > .04) return d[1]; const n = Math.round(q), a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? d[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? d[1] : d[2];
}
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
  if (!rest && unit) return {raw, qty:q, qty2:q2, unit:'', uraw:'', name:uraw}; // „2 paketa“ bez naziva
  return {raw, qty:q, qty2:q2, unit, uraw, name:rest || s};
}
function fmt(n) {
  if (Math.abs(n - .125) < .02) return '⅛';
  if (n >= 10) return String(Math.round(n));
  const w = Math.floor(n), f = n - w;
  if (f < .04) return String(w || 0); if (f > .96) return String(w + 1);
  for (const [v, c] of [[.25,'¼'],[.5,'½'],[.75,'¾'],[1/3,'⅓'],[2/3,'⅔']]) if (Math.abs(f - v) < .04) return (w || '') + c;
  return String(Math.round(n * 10) / 10).replace('.', ',');
}
function toBase(p, f) {
  const q = (p.qty2 ? (p.qty + p.qty2) / 2 : p.qty) * dampen(p.name, f);
  return ({kg:[1000,'g'], g:[1,'g'], dag:[10,'g'], l:[1000,'ml'], dl:[100,'ml'], cl:[10,'ml'], ml:[1,'ml']}[p.unit] ? (k => ({q:q * k[0], u:k[1]}))({kg:[1000,'g'], g:[1,'g'], dag:[10,'g'], l:[1000,'ml'], dl:[100,'ml'], cl:[10,'ml'], ml:[1,'ml']}[p.unit]) : {q, u:p.unit});
}
function showQty(q, u) { if (u === 'g' && q >= 1000) return [q / 1000, 'kg']; if (u === 'ml' && q >= 1000) return [q / 1000, 'l']; return [q, u]; }
function lineText(p, f) {
  if (p.qty == null) return p.name; f = dampen(p.name, f); // so i začini rastu sporije
  if (p.qty2) return [fmt(p.qty * f) + '–' + fmt(p.qty2 * f), unitForm(p.uraw, p.qty2 * f), p.name].filter(Boolean).join(' ');
  let q = p.qty * f, u = p.uraw;
  if (p.unit === 'g' && q >= 1000) { q /= 1000; u = 'kg'; } else if (p.unit === 'ml' && q >= 1000) { q /= 1000; u = 'l'; }
  return [fmt(q), unitForm(u, q), p.name].filter(Boolean).join(' ');
}
function shopText(i) { if (i.qty == null) return i.name; const [q, u] = showQty(i.qty, i.unit); return [fmt(q), unitForm(u, q), i.name].filter(Boolean).join(' '); }

/* ---------- kupovina ---------- */
function addToShop(items, from, list = S.shop) {
  let n = 0;
  items.forEach(({p, f}) => {
    if (p.qty == null) {
      const ex = list.find(i => !i.done && i.qty == null && sameItem(i.name, p.name));
      if (ex) { if (from && !ex.from.includes(from)) ex.from.push(from); }
      else list.push({id:uid(), name:p.name, qty:null, unit:'', aisle:aisleOf(p.name), done:false, from:from ? [from] : []});
    } else {
      const b = toBase(p, f);
      const ex = list.find(i => !i.done && i.qty != null && i.unit === b.u && sameItem(i.name, p.name));
      if (ex) { ex.qty += b.q; if (from && !ex.from.includes(from)) ex.from.push(from); }
      else list.push({id:uid(), name:p.name, qty:b.q, unit:b.u, aisle:aisleOf(p.name), done:false, from:from ? [from] : []});
    }
    n++;
  });
  if (list === S.shop) save(); return n;
}
function shopEdit(i, v) {
  v = v.trim(); if (!v || v === shopText(i)) return; const p = parseLine(v), b = p.qty != null ? toBase(p, 1) : null, was = i.name;
  i.name = p.name; i.qty = b ? b.q : null; i.unit = b ? b.u : ''; if (p.name !== was) i.aisle = aisleOf(p.name);
}
// „mlijeko, jaja, 1,5 kg brašna“ ili zalijepljena lista: svaka stvar posebno
const splitItems = v => v.split(/\n|;|,(?!\d)/).map(x => x.replace(/^[\s•*–-]+/, '').trim()).filter(Boolean);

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
const BURG = '<button class="burg" data-a="menu" aria-label="Meni"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>';
let magN = 0; // naslov od magnetnih slova
const mag = t => { magN = 0; return t.split(' ').map(w => `<span class="mw">${[...w].map(c => `<i class="m${magN++ % 4}">${c}</i>`).join('')}</span>`).join(' '); };
const hdr = (title, right = '') => `<div class="hdr">${BURG}<h1 aria-label="${title}"><span aria-hidden="true">${mag(title)}</span></h1>${right}</div>`;
function heroPick() {
  if (ui.q.trim() || ui.filter !== 'all' || (S.prefs.sort || 'new') !== 'new') return null;
  const withImg = S.recipes.filter(r => r.img), favs = withImg.filter(r => r.fav), pool = favs.length ? favs : withImg;
  if (!pool.length) return null;
  return pool[new Date().getDate() % pool.length];
}
function vRecipes() {
  const tags = allTags(), soon = expiring();
  const dice = `<button class="burg" data-a="rand" aria-label="Šta da kuham?">🎲</button>`;
  const today = S.plan[dkey(new Date())] || {}, eat = SLOTS.map(([k]) => planEntry(today[k])).map(e => e && recipe(e.id)).filter(Boolean);
  return `${hdr('Šta kuhamo?', dice)}
  <button class="handle" data-a="tab" data-id="stock" aria-label="Otvori frižider (Zalihe)"></button>
  <div class="notes"><button class="note" data-a="tab" data-id="plan">${eat.length ? `Danas:<br>${eat.map(x => esc(x.title)).join('<br>')}` : 'Danas:<br>još ništa u planu'}</button>${soon.length ? `<button class="note n2" data-a="cooksoon">Potroši:<br>${soon.slice(0, 3).map(i => esc(i.name)).join('<br>')}${soon.length > 3 ? '…' : ''}</button>` : ''}${tomorrowNote()}</div>
  <div class="field row"><input id="q" type="search" aria-label="Pretraži recepte" placeholder="Naziv, sastojak ili oznaka" autocomplete="off" value="${esc(ui.q)}">${S.recipes.length > 5 ? '<button class="burg" data-a="sort" aria-label="Redoslijed recepata"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M4 16l3 3 3-3M13 6h8M13 12h6M13 18h4"/></svg></button>' : ''}</div>
  <div class="scrollx"><button class="chip ${ui.filter==='all'?'on':''}" data-a="flt" data-id="all">Sve</button><button class="chip ${ui.filter==='fav'?'on':''}" data-a="flt" data-id="fav">♥ Favoriti</button>${tags.map(t => `<button class="chip ${ui.filter===t?'on':''}" data-a="flt" data-id="${esc(t)}">${esc(t)}</button>`).join('')}</div>
  <div id="rgrid">${recipeGrid()}</div>
  <button class="fab" data-a="addmenu" aria-label="Dodaj recept">+</button>`;
}
const SORTS = [['new', 'Zadnje dodano'], ['az', 'Po abecedi'], ['rate', 'Najbolje ocijenjeno'], ['old', 'Dugo nije kuhano']];
function sortRecipes(l, q) {
  const s = S.prefs.sort || 'new', last = r => (r.cooked || []).slice(-1)[0] || '';
  if (q) { const hit = r => fold(r.title).includes(q); return [...l].sort((a, b) => hit(b) - hit(a)); } // prvo ono što se poklapa u nazivu
  if (s === 'az') return [...l].sort((a, b) => a.title.localeCompare(b.title, 'bs'));
  if (s === 'rate') return [...l].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (s === 'old') return [...l].sort((a, b) => last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0);
  return l;
}
const recN = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'recept' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'recepta' : 'recepata');
const mins = m => { m = +m || 0; return !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
function recipeGrid() {
  const q = fold(ui.q);
  let list = S.recipes.filter(r => (ui.filter === 'all' || (ui.filter === 'fav' ? r.fav : (r.tags || []).includes(ui.filter))) && (!q || q.split(' ').every(w => fold(r.title + ' ' + (r.tags || []).join(' ') + ' ' + (r.ingredients || '')).includes(w))));
  list = sortRecipes(list, q);
  if (!S.recipes.length) return `<div class="empty"><b>📖</b>Ovdje će biti tvoji recepti.<br>Napiši prvi, uvezi ga s linka ili odaberi neki gotov.</div><button class="btn" data-a="addmenu">Dodaj recept</button><button class="btn s" data-a="tab" data-id="discover">Pogledaj gotove recepte</button>`;
  if (!list.length) return `<div class="empty">Nijedan recept ne odgovara${ui.q.trim() ? ` pretrazi „${esc(ui.q.trim())}“` : ' ovom filteru'}.</div>${ui.q.trim() ? `<button class="btn s" data-a="qdisc">Traži u Otkrij</button>` : ''}`;
  const h = heroPick(), rest = h ? list.filter(r => r.id !== h.id) : list;
  const pol = (r, big) => `<button class="card${big ? ' bigp' : ''}" data-a="open" data-id="${r.id}"><div class="im" ${big ? img(r.img) : thumb(r)}>${r.img ? '' : '🍽️'}</div><div class="t">${r.fav ? '♥ ' : ''}${esc(r.title)}</div><div class="m">${[big ? 'Recept dana' : '', r.time ? esc(mins(r.time) || r.time) : '', esc(baseChip(r)), r.rating ? '★' + r.rating : ''].filter(Boolean).join(', ')}</div></button>`;
  return `<div class="grid">${h ? pol(h, true) : ''}${rest.map(r => pol(r)).join('')}</div>`;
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
  return `Količine ×${(Math.round(f * 100) / 100).toString().replace('.', ',')}` + (r.mode === 'pan' ? ' – vrijeme pečenja se može razlikovati, prati recept i provjeri čačkalicom.' : '') + (f >= 1.5 || f <= .67 ? ' So, začini i kvasac se mijenjaju blaže; probaj pa dodaj.' : '');
}
function ingHTML(r) {
  const f = factor(r), ls = lines(r);
  const body = ls.map((raw, i) => isHead(raw) ? `<div class="sec">${esc(headText(raw))}</div>` :
    `<button class="item" data-a="tsel" data-id="${i}" aria-pressed="${ui.sel.has(i)}"><span class="cb ${ui.sel.has(i)?'on':''}">${ui.sel.has(i)?'✓':''}</span><span class="tx">${esc(lineText(parseLine(raw), f))}</span>${inStock(parseLine(raw).name) ? '<span class="pill ok">imaš</span>' : ''}</button>`).join('');
  const n = ls.filter((raw, i) => !isHead(raw) && ui.sel.has(i)).length;
  return (body || '<p class="muted">Nema sastojaka.</p>') + `<button class="btn" data-a="addshop" data-id="${r.id}" ${n ? '' : 'disabled'}>＋ Dodaj u kupovinu (${n})</button>`;
}
const stepList = r => (r.steps || '').split('\n').map(s => s.trim()).filter(Boolean);
function stepMin(s) { // „1 sat i 30 min“, „pola sata“, „35–40 minuta“, „oko sat vremena“, „1,5 h“
  const t = fold(s).replace(/½/g, ',5').replace(/(^|\s),5/g, '$10,5').replace(/(\d) i (?:po|pola|pol) (?=sat|ur)/g, '$1,5 '), N = '(\\d+(?:[.,]\\d+)?)', R = N + '(?:\\s*(?:-|–|do)\\s*' + N + ')?\\s*(?:-?ak\\s+)?';
  if (/preko noci|overnight/.test(t) && !/\d\s*(min|h\b|sat|hour)/.test(t)) return 0;
  const h = t.match(new RegExp(R + '(?:sat[ai]?|h|hours?|hrs?|ur[aoei]?)(?![a-z])')), m = t.match(new RegExp(R + '(?:min\\w*)(?![a-z])')); let v = 0;
  if (h) { v = num(h[2] || h[1]) * 60; if (/^\s*(i|and)?\s*(po|pol|pola)(?![a-z])/.test(t.slice(h.index + h[0].length))) v += 30; }
  else if (/(^|[^a-z])(pola|pol) (sata|ure)|half an hour/.test(t)) v = 30; else if (/(^|[^a-z])(sat|jedan sat|uru|an hour)( vremena| i po)?(?![a-z])/.test(t) && !/sat na|na sat/.test(t)) v = /sat i po/.test(t) ? 90 : 60;
  if (m && h) { const gap = t.slice(h.index + h[0].length, m.index); if (m.index > h.index && /^\s*(i|and|,)?\s*$/.test(gap)) v += num(m[2] || m[1]); } else if (m && !v) v = num(m[2] || m[1]);
  return v > 0 && v <= 2880 ? Math.round(v) : 0;
}
function stepsHTML(r) {
  return (r.steps || '').split('\n').map(s => s.trim()).filter(Boolean).map((s, i) => {
    const min = stepMin(s);
    return `<div class="step"><span class="n">${i + 1}</span><div>${esc(s)}${min ? `<br><button class="tm" data-a="timer" data-min="${min}" data-l="${esc(r.title)} · korak ${i + 1}">⏱ Tajmer ${mins(min)}</button>` : ''}</div></div>`;
  }).join('');
}
function nutText(r) {
  const n = r.nut || {}; const a = [];
  if (n.kcal) a.push(esc(n.kcal) + ' kcal'); if (n.p) a.push('B ' + esc(n.p) + ' g'); if (n.c) a.push('UH ' + esc(n.c) + ' g'); if (n.f) a.push('M ' + esc(n.f) + ' g');
  return a.length ? `<div class="sec">Po porciji</div><div class="chips">${a.map(x => `<span class="chip">${x}</span>`).join('')}</div>` : '';
}
function vRecipe() {
  const r = recipe(ui.id); if (!r) { ui.view = null; return vRecipes(); }
  return `<div class="rhead"><div class="hero full" ${img(r.img)}>${r.img ? '' : '🍽️'}</div>
  <div class="ov"><button class="glass" data-a="back" aria-label="Nazad">‹</button><span class="sp"></span><button class="glass" data-a="fav" data-id="${r.id}" aria-label="Favorit">${r.fav ? '♥' : '♡'}</button><button class="glass w" data-a="edit" data-id="${r.id}">Uredi</button></div></div>
  <div class="pane"><h2>${esc(r.title)}</h2>
  <div class="chips">${r.time ? `<span class="chip">${esc(mins(r.time) || r.time)}</span>` : ''}${baseChip(r) ? `<span class="chip">${esc(baseChip(r))}</span>` : ''}${aheadStep(r) ? '<span class="chip ah">Počni dan ranije</span>' : ''}${(r.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join('')}${r.src ? (/^https?:\/\//.test(r.url || '') ? `<a class="chip" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.src)} ↗</a>` : `<span class="chip">${esc(r.src)}</span>`) : ''}</div>
  ${nutText(r)}
  ${scaleCard(r)}
  <div class="sec">Sastojci</div><div id="ings">${ingHTML(r)}</div>
  <button class="btn s" data-a="toplan" data-id="${r.id}">Dodaj u plan ishrane</button>
  ${r.steps ? `<div class="sec">Priprema</div><button class="btn" style="margin-top:0" data-a="cm">Kuhaj korak po korak</button><div>${stepsHTML(r)}</div>` : ''}
  <div class="sec">Moje iskustvo</div>
  <div class="stars">${[1, 2, 3, 4, 5].map(n => `<button class="${(r.rating || 0) >= n ? 'on' : ''}" data-a="rate" data-id="${n}" aria-label="Ocjena ${n}">★</button>`).join('')}</div>
  <div class="field" style="margin-top:10px"><textarea id="note" aria-label="Bilješka" style="min-height:70px" placeholder="Bilješka (npr. manje soli, duže peći…)">${esc(r.note || '')}</textarea></div>
  <button class="btn s" data-a="cooked" data-id="${r.id}">✔ Skuhano danas</button>
  <p class="muted" style="font-size:13px">${cookedText(r)}</p>
  <div class="ghost"><button class="btn s" data-a="rshare" data-id="${r.id}">Podijeli</button><button class="btn s" data-a="print">Štampaj</button><button class="btn s" data-a="rcopy" data-id="${r.id}">Dupliciraj</button></div>
  <div style="height:20px"></div><button class="link d" data-a="del" data-id="${r.id}">Obriši recept</button></div>`;
}
/* ---------- kuhanje korak po korak ---------- */
function stepIngs(r, s) { // sastojci koji se spominju u koraku
  const w = new Set(stems(s)), f = factor(r);
  return lines(r).filter(x => !isHead(x)).map(parseLine).filter(p => { const t = stems(p.name.replace(/\(.*?\)/g, '').split(',')[0]); return t.length && t.some(x => w.has(x)); }).map(p => lineText(p, f));
}
function vCookmode() {
  const r = recipe(ui.id), l = r ? stepList(r) : []; if (!l.length) { ui.view = null; return vRecipes(); }
  const i = ui.step = Math.min(Math.max(ui.step || 0, 0), l.length - 1), s = l[i], min = stepMin(s), ing = stepIngs(r, s), last = i === l.length - 1;
  return `<div class="cm"><div class="top"><button class="link" data-a="back">‹ Recept</button><b aria-live="polite">Korak ${i + 1} od ${l.length}</b><button class="link" data-a="cmings">Sastojci</button></div>
  <div class="cmp" aria-hidden="true">${l.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="cmt"><p class="${s.length > 260 ? 'long' : ''}">${esc(s)}</p>
  ${min ? `<button class="btn s" data-a="timer" data-min="${min}" data-l="${esc(r.title)}, korak ${i + 1}">⏱ Pokreni tajmer ${mins(min)}</button>` : ''}
  ${ing.length ? `<div class="sec">Za ovaj korak</div><ul class="cmi">${ing.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
  <div class="cmn"><button class="btn s" data-a="cmgo" data-id="-1" ${i ? '' : 'disabled'}>Nazad</button><button class="btn" data-a="${last ? 'cooked' : 'cmgo'}" data-id="${last ? r.id : 1}">${last ? '✔ Gotovo' : 'Dalje'}</button></div></div>`;
}
async function wakeSet(on) {
  if (!('wakeLock' in navigator)) return; ui.wakeOn = on; if (on) await wakeReq(); else { try { ui.wake && await ui.wake.release(); } catch {} ui.wake = null; }
}
/* nakon kuhanja: ponudi da se potrošeno skine iz zaliha */
function cookedSheet(r) {
  const f = factor(r), used = new Map();
  lines(r).filter(x => !isHead(x)).map(parseLine).forEach(p => {
    const it = stockSorted().find(i => covers(i.name, p.name)); if (!it) return; const b = p.qty != null ? toBase(p, f) : null, o = used.get(it.id) || {it, q:0, odd:false};
    if (b && it.q != null && unit1(b.u) === unit1(it.u)) o.q += b.q; else o.odd = true; used.set(it.id, o);
  });
  const l = ui.use = [...used.values()]; if (!l.length) { toast('Zabilježeno da si danas kuhao/la'); return; }
  modal(`<h3>Skinuti iz zaliha?</h3><p class="muted hint">Zabilježeno je da si danas kuhao/la „${esc(r.title)}“. Označi šta je potrošeno.</p>${l.map((o, k) => { const left = o.odd && !o.q ? null : o.it.q - o.q;
    return `<label class="item ck"><input type="checkbox" class="usec" data-k="${k}" ${left == null ? '' : 'checked'}><span class="tx sp">${esc(o.it.name)}<small class="muted sub">${left == null ? 'označi samo ako je potrošeno do kraja' : left > 1e-6 ? `ostaje ${esc(stockQty({q:left, u:o.it.u}))} od ${esc(stockQty(o.it))}` : 'potroši se do kraja'}</small></span></label>`; }).join('')}
  <button class="btn" data-a="useok">Skini označeno</button><button class="btn s" data-a="closem">Ne diraj zalihe</button>`);
}
function recipeText(r) {
  const f = factor(r); return [r.title, [mins(r.time), r.mode === 'pan' ? panText(ui.tg ? ui.tg.pan : r.pan) : ui.tg && ui.tg.n ? `${ui.tg.n} ${unitWord(r, ui.tg.n)}` : ''].filter(Boolean).join(', '), '', 'Sastojci:', ...lines(r).map(x => isHead(x) ? '\n' + headText(x) + ':' : '• ' + lineText(parseLine(x), f)), '', 'Priprema:', ...stepList(r).map((s, i) => `${i + 1}. ${s}`), ...(r.url ? ['', r.url] : [])].join('\n').replace(/\n{3,}/g, '\n\n');
}
async function shareText(title, txt, done) {
  if (navigator.share) { try { await navigator.share({title, text:txt}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt); toast(done); } catch { toast('Dijeljenje nije podržano u ovom pregledniku'); }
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
    <button class="btn s" style="margin:0;grid-column:1/-1" data-a="translate">🌐 Prevedi na bosanski</button>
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
  const row = i => `<div class="item ${i.done?'done':''}"><button class="row sp" style="text-align:left" data-a="tshop" data-id="${i.id}" aria-pressed="${i.done}"><span class="cb ${i.done?'on':''}">${i.done?'✓':''}</span><span class="sp"><span class="tx">${esc(shopText(i))}</span>${i.from && i.from.length && !i.done ? `<small class="muted" style="display:block;font-size:11px">${esc(i.from.slice(0, 2).join(', '))}${i.from.length > 2 ? '…' : ''}</small>` : ''}</span></button>${i.done ? `<button class="ai" data-a="one2stock" data-id="${i.id}" aria-label="Prebaci u zalihe">📦</button>` : `<button class="ai" data-a="cyc" data-id="${i.id}" aria-label="Uredi: ${esc(i.name)}">${(AISLES.find(a => a[0] === i.aisle) || AISLES[AISLES.length - 1])[1]}</button>`}</div>`;
  const groups = AISLES.map(([k, e, n]) => [e, n, open.filter(i => (i.aisle || 'other') === k)]).filter(g => g[2].length);
  return `${hdr('Kupovina', `${MICB}<button class="burg" data-a="shareshop" aria-label="Podijeli listu">↗︎</button>`)}
  ${S.shop.length ? `<div class="sum"><b>${open.length} za kupiti</b><span>${done.length} kupljeno</span><i style="width:${Math.round(done.length / S.shop.length * 100)}%"></i></div>` : ''}
  <form id="shopform" class="row field"><input id="shopin" placeholder="npr. 2 jaja ili mlijeko" aria-label="Nova stavka" autocomplete="off"><button class="btn" aria-label="Dodaj" style="width:auto;margin:0;padding:12px 18px">＋</button></form>
  ${done.length ? `<button class="btn" style="margin-top:0" data-a="shop2stock">📦 Prebaci kupljeno u zalihe (${done.length})</button>` : ''}
  <div class="paper">${groups.map(([e, n, it]) => `<div class="sec">${e} ${n}</div>${it.map(row).join('')}`).join('')}
  ${!S.shop.length ? `<div class="empty"><b>🛒</b>Lista je prazna.<br>Otvori recept i dodaj sastojke jednim dodirom.</div>` : ''}
  ${done.length ? `<div class="sec">Kupljeno · 📦 prebacuje u zalihe</div>${done.map(row).join('')}<button class="link d" data-a="cleardone">Obriši kupljeno</button>` : ''}</div>`;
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
      return `<div class="slot"><button class="sbtn" data-a="slot" data-k="${k}" data-s="${s}"><span class="lb">${lb}</span>` +
        (r ? `<span class="th" ${thumb(r)}>${r.img ? '' : '🍽️'}</span><span style="flex:1">${esc(r.title)}${Math.abs(e.f - 1) > .005 ? ` <small class="muted">×${(Math.round(e.f * 100) / 100).toString().replace('.', ',')}</small>` : ''}</span></button><button class="x" aria-label="Ukloni iz plana: ${esc(r.title)}" data-a="unslot" data-k="${k}" data-s="${s}">✕</button>` : `<span class="muted" aria-label="Dodaj">＋</span></button>`) + `</div>`;
    }).join('');
    days += `<div class="day ${k===today?'today':''}"><h3>${DAYS[i]} <small>${fmtD(d)}${kcal ? ' · ' + Math.round(kcal) + ' kcal' : ''}</small></h3>${slots}</div>`;
  }
  return `${hdr('Plan ishrane')}
  <div class="top"><button class="link" data-a="wk" data-id="-1" aria-label="Prošla sedmica">‹</button><button class="link" data-a="wk0"><b>${ui.week === 0 ? 'Ova sedmica' : ui.week === 1 ? 'Sljedeća sedmica' : ui.week === -1 ? 'Prošla sedmica' : 'Sedmica'}</b> ${fmtD(st)} – ${fmtD(en)}</button><button class="link" data-a="wk" data-id="1" aria-label="Sljedeća sedmica">›</button></div>
  ${days}<div class="ghost"><button class="btn s" data-a="copyweek">↻ Kopiraj prošlu sedmicu</button><button class="btn s" data-a="tpl">📋 Predlošci</button></div>
  <button class="btn" data-a="weekshop">🛒 Dodaj sastojke sedmice u kupovinu</button>`;
}
function pickSheet(k, s) {
  ui.pk = {k, s}; const d = new Date(k + 'T00:00:00');
  modal(`<h3>${(SLOTS.find(x => x[0] === s) || [])[1]}, ${DAYS[(d.getDay() + 6) % 7].toLowerCase()} ${d.getDate()}.${d.getMonth() + 1}.</h3>${S.recipes.length > 6 ? '<div class="field"><input id="pq" type="search" aria-label="Pretraži recepte" placeholder="Pretraži recepte" autocomplete="off"></div>' : ''}<div id="plist">${pickList('')}</div>`);
}
function pickList(q) {
  const {k, s} = ui.pk, w = fold(q).split(' ').filter(Boolean), l = S.recipes.filter(r => w.every(x => fold(r.title + ' ' + (r.tags || []).join(' ')).includes(x)));
  return l.map(r => `<button class="item" data-a="setslot" data-k="${k}" data-s="${s}" data-id="${r.id}"><span class="pth" ${thumb(r)}>${r.img ? '' : '🍽️'}</span><span class="sp">${esc(r.title)}<small class="muted sub">${[mins(r.time), r.fav ? '♥' : ''].filter(Boolean).join(' ')}</small></span></button>`).join('') || '<p class="muted">Nijedan recept ne odgovara.</p>';
}
function slotSheet(k, s) {
  const e = planEntry((S.plan[k] || {})[s]), r = e && recipe(e.id); if (!r) return pickSheet(k, s);
  const n = +r.servings || 0, now = n ? Math.max(1, Math.round(n * e.f)) : 0;
  modal(`<h3>${esc(r.title)}</h3>${n && r.mode !== 'pan' ? `<div class="row" style="margin-bottom:12px"><button class="step-b" data-a="sln" data-k="${k}" data-s="${s}" data-id="-1" aria-label="Manje">−</button><b class="big">${now}</b><button class="step-b" data-a="sln" data-k="${k}" data-s="${s}" data-id="1" aria-label="Više">+</button><span class="muted">${unitWord(r, now)}</span></div>` : ''}
  <button class="btn" data-a="slopen" data-k="${k}" data-s="${s}">Otvori recept</button><button class="btn s" data-a="slotnew" data-k="${k}" data-s="${s}">Zamijeni drugim</button><button class="btn s" data-a="unslot" data-k="${k}" data-s="${s}">Ukloni iz plana</button>`);
}
function weekShop() { // pregled prije dodavanja: šta već imaš nije označeno
  const st = weekStart(ui.week), today = dkey(new Date()), list = []; let meals = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(st); d.setDate(d.getDate() + i); const k = dkey(d); if (k < today) continue;
    Object.values(S.plan[k] || {}).forEach(v => { const e = planEntry(v), r = e && recipe(e.id); if (r) { meals++; addToShop(lines(r).filter(x => !isHead(x)).map(x => ({p:parseLine(x), f:e.f})), r.title, list); } }); }
  if (!list.length) { toast(ui.week < 0 ? 'Ova sedmica je prošla' : 'Nema planiranih obroka od danas do kraja ove sedmice'); return; }
  const ord = AISLES.map(a => a[0]); list.sort((a, b) => ord.indexOf(a.aisle) - ord.indexOf(b.aisle)); ui.ws = list;
  modal(`<h3>Za kupovinu</h3><p class="muted hint">Sastojci za obroke od danas do kraja sedmice (${meals}). Ono što već imaš nije označeno.</p>${list.map((i, k) => { const have = inStock(i.name), base = /^(vod[aeu]|led|kockic\w* leda)( |$)/.test(fold(i.name)); return `<label class="item ck"><input type="checkbox" class="wsc" data-k="${k}" ${have || base ? '' : 'checked'}><span class="tx sp">${esc(shopText(i))}<small class="muted sub">${esc(i.from.slice(0, 2).join(', '))}${i.from.length > 2 ? '…' : ''}</small></span>${have ? '<span class="pill ok">imaš</span>' : ''}</label>`; }).join('')}<div class="stick"><button class="btn" data-a="wsok">Dodaj označeno na listu</button></div>`);
}
function vDiscover() {
  return `${hdr('Otkrij')}
  <form id="dsearch" class="row field"><input id="dq" type="search" aria-label="Traži recepte" placeholder="Traži recepte (npr. ćevapi, piletina, pasta)" value="${esc(ui.dq || '')}" autocomplete="off"><button class="btn" aria-label="Traži" style="width:auto;margin:0;padding:12px 18px">🔍</button></form>
  <div class="scrollx">${CATS.filter(c => c[0] !== 'BEEF' || showBeef()).map(([k, n]) => `<button class="chip ${ui.cat===k || (k==='NOVO' && ui.cat==='TREND')?'on':''}" data-a="cat" data-id="${k}">${n}</button>`).join('')}</div>
  <div id="dgrid"><div class="spin">Učitavam…</div></div>
  <p class="muted" style="font-size:12px;margin-top:18px">Izvori: vlastita zbirka balkanskih recepata, UniTools (CC BY-SA 4.0), besplatne baze TheMealDB i DummyJSON te poznati svjetski blogovi (uz svaki recept stoji link).</p>`;
}
const uniq = arr => { const s = new Set(); return arr.filter(m => m && !s.has(m.idMeal) && s.add(m.idMeal)); };
const mealNames = m => { const n = []; for (let i = 1; i <= 20; i++) { const x = (m['strIngredient' + i] || '').trim(); if (x) n.push(x); } return n; };
const djMap = x => ({idMeal:'dj' + x.id, strMeal:x.name, strMealThumb:x.image, strArea:x.cuisine, _dj:x.id, _ing:(x.ingredients || []).join(' ; '), _r:x});
async function loadCat(cat) {
  if (cat === 'MORE') {
    const j = await getJSON('https://dummyjson.com/recipes?limit=0&select=name,cuisine,tags,mealType,ingredients,instructions,prepTimeMinutes,cookTimeMinutes,servings,caloriesPerServing,image', 2);
    return (j.recipes || []).map(djMap);
  }
  if (cat === 'BAL') {
    const res = await Promise.all(['Croatian', 'Greek', 'Turkish'].map(a => getJSON(API + 'filter.php?a=' + a).then(x => x.meals || []).catch(() => null)));
    if (res.every(x => x === null)) throw new Error('mreža nije dostupna');
    return uniq([].concat(...res.map(x => x || [])));
  }
  if (cat === 'VEG' || cat === 'SALAD' || cat === 'BEEF') {
    const reqs = cat === 'VEG' ? ['filter.php?c=Vegetarian', 'filter.php?c=Vegan'] : cat === 'BEEF' ? ['filter.php?c=Beef', 'filter.php?i=Veal'] : ['search.php?s=salad', 'search.php?s=slaw'];
    const res = await Promise.all(reqs.map(q => getJSON(API + q).then(x => x.meals || []).catch(() => null)));
    if (res.every(x => x === null)) throw new Error('mreža nije dostupna');
    let list = uniq([].concat(...res.map(x => x || [])));
    if (cat === 'SALAD') { list = list.filter(m => !hasBV(mealNames(m)) && okMeal(m.idMeal, m.strMeal)); list.forEach(m => { cache['m:' + m.idMeal] = m; }); }
    return list;
  }
  return (await getJSON(API + 'filter.php?c=' + cat)).meals || [];
}
async function runSearch(card, mcard, mok) {
  const q = (ui.dq || '').trim(), box = () => $('#dgrid'); if (!q) { ui.cat = 'POP'; render(); return; }
  const nq = q.toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd');
  const own = BALKAN.map((b, i) => [b, i]).filter(([b]) => (b.title + ' ' + b.ingredients).toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').includes(nq) && !badText(b.title + ' ' + b.ingredients)).map(([b, i]) => card('bopen', i, b.img, b.title, b.area))
    .concat(SVIJET.map((x, i) => [x, i]).filter(([x]) => fold(x.t + ' ' + x.a + ' ' + x.i + ' ' + x.e).includes(fold(q)) && !badText(x.e)).sort((a, b) => fold(b[0].t).includes(fold(q)) - fold(a[0].t).includes(fold(q))).slice(0, 24).map(([x, i]) => lcard('svopen', i, svImg(x), x.t, x.a)));
  const head = c => `<div class="top"><b>Rezultati: „${esc(q)}“</b><button class="link" data-a="dclear">✕ Očisti</button></div>` + c;
  box().innerHTML = head(`<div class="grid">${own.join('')}</div><div id="sres"><div class="spin">Tražim u bazama…</div></div><div id="bres"></div>`); lazyBg(box());
  let terms = [q]; try { const en = await toEN(q); if (en.length) terms.push(en.join(' ')); terms.push(...en.slice(0, 2)); } catch {}
  terms = [...new Set(terms.map(t => t.trim()).filter(Boolean))].slice(0, 4);
  const found = new Map(); let okReq = 0;
  await Promise.all(terms.flatMap(t => [
    getJSON(API + 'search.php?s=' + encodeURIComponent(t), 1).then(r => { okReq++; (r.meals || []).forEach(m => { if (!hasBV(mealNames(m))) found.set(m.idMeal, m); }); }).catch(() => {}),
    getJSON('https://dummyjson.com/recipes/search?q=' + encodeURIComponent(t) + '&limit=20', 1).then(r => { okReq++; (r.recipes || []).forEach(x => found.set('dj' + x.id, djMap(x))); }).catch(() => {})
  ]));
  if (ui.cat !== 'SEARCH' || !$('#sres')) return;
  const list = [...found.values()].filter(mok);
  blogSearch(terms[1] || q, 8).then(l => { if (l.length && ui.cat === 'SEARCH' && ui.dq === q && $('#bres')) { $('#bres').innerHTML = `<div class="sec">S poznatih blogova</div><div class="grid">${l.slice(0, 16).map(nvCard).join('')}</div>`; lazyBg($('#bres')); const e = $('#sres .empty'); if (e) e.remove(); } }).catch(() => {});
  $('#sres').innerHTML = list.length ? `<div class="grid" style="margin-top:14px">${list.map(mcard).join('')}</div>` : (own.length ? '' : `<div class="empty">${okReq ? 'Ništa nije nađeno. Probaj drugu riječ ili engleski naziv.' : 'Ne mogu pretražiti baze (mreža?).<br><button class="btn s" data-a="retry">↻ Pokušaj ponovo</button>'}</div>`);
}
async function fillDiscover() {
  const cat = ui.cat; if (!$('#dgrid')) return;
  if (cat === 'SVIJET') { fillSvijet(); return; } if (cat === 'NOVO') { fillNovo(); return; } if (cat === 'TREND') { fillTrend(); return; }
  await ensureBlocked(); if (ui.cat !== cat || !$('#dgrid')) return;
  const card =(a, id, im, t, m) => `<button class="card" data-a="${a}" data-id="${id}"><div class="im" ${img(smallImg(im))}></div><div class="t">${esc(t)}</div>${m ? `<div class="m">${esc(m)}</div>` : ''}</button>`;
  if (cat === 'POP') {
    const own = POPULAR.map((m, i) => card('popen', i, m.img, m.title, m.area));
    const rest = POP_MEALS.filter(([id, t]) => okMeal(id, t)).map(([id, t, f]) => card('dopen', id, MEAL_IMG + f + '/medium', t, ''));
    $('#dgrid').innerHTML = `<div class="grid">${own.concat(rest).join('')}</div>`; ensureBlocked(); return;
  }
  const mcard = m => m._dj ? (cache['dj:' + m._dj] = m._r, card('djopen', m._dj, m.strMealThumb, m.strMeal, m.strArea)) : card('dopen', m.idMeal, m.strMealThumb + '/medium', m.strMeal, '');
  const mok = m => okMeal(m.idMeal, m.strMeal) && !(m._ing && badText(m._ing));
  if (cat === 'BALKAN') {
    const own = BALKAN.map((b, i) => [b, i]).filter(([b]) => !badText(b.title + ' ' + b.ingredients)).map(([b, i]) => card('bopen', i, b.img, b.title, b.area));
    $('#dgrid').innerHTML = `<div class="grid">${own.join('')}</div><div class="sec">Iz susjedstva (Hrvatska, Grčka, Turska)</div><div id="bapi"><div class="spin">Učitavam…</div></div>`;
    const put = l => { if ($('#bapi') && ui.cat === 'BALKAN') $('#bapi').innerHTML = `<div class="grid">${l.filter(mok).map(mcard).join('')}</div>`; };
    const cb = cache['c:BAL'] || LS.get('c:BAL');
    try { if (cb) { put(cb); loadCat('BAL').then(l => { cache['c:BAL'] = l; LS.set('c:BAL', l); put(l); }).catch(() => {}); } else { const l = await loadCat('BAL'); cache['c:BAL'] = l; LS.set('c:BAL', l); put(l); } }
    catch { if ($('#bapi')) $('#bapi').innerHTML = `<div class="empty" style="padding:16px">Ne mogu učitati (mreža).<br><button class="btn s" data-a="retry">↻ Pokušaj ponovo</button></div>`; }
    return;
  }
  if (cat === 'SEARCH') { await runSearch(card, mcard, mok); return; }
  const key = 'c:' + cat, show = list => { if (ui.cat === cat && $('#dgrid')) $('#dgrid').innerHTML = `<div class="grid">${list.filter(mok).map(mcard).join('')}</div>`; };
  await ensureBlocked();
  const cached = cache[key] || LS.get(key);
  const fresh = loadCat(cat).then(l => { cache[key] = l; LS.set(key, l); return l; });
  try {
    if (cached) { show(cached); fresh.then(show).catch(() => {}); }
    else show(await fresh);
  } catch (e) { if (ui.cat === cat && $('#dgrid')) $('#dgrid').innerHTML = `<div class="empty">Ne mogu učitati recepte (slaba mreža ili servis ne radi).<br><span style="font-size:12px">${esc(String(e && e.message || e).slice(0, 80))}</span><br><button class="btn s" data-a="retry">↻ Pokušaj ponovo</button></div>`; }
}
function vDmeal() {
  const m = ui.dm;
  if (!m) return `<div class="top"><button class="link" data-a="back">‹ Nazad</button></div><div class="spin">Učitavam…</div>`;
  const saved = S.recipes.some(r => r.mid === m.id);
  return `<div class="top"><button class="link" data-a="back">‹ Nazad</button></div>
  <div class="hero" ${img(m.img)}></div><h2>${esc(m.title)}</h2>
  <div class="chips"><span class="chip">${esc(m.cat)}</span>${m.area ? `<span class="chip">${esc(m.area)}</span>` : ''}${m.rec && +m.rec.time ? `<span class="chip">${mins(m.rec.time)}</span>` : ''}${m.rec && +m.rec.servings ? `<span class="chip">${baseChip({...m.rec, pan:m.rec.pan})}</span>` : ''}</div>
  <button class="btn" data-a="dsave" ${saved ? 'disabled' : ''}>${saved ? '✓ Spremljeno u moje recepte' : '＋ Spremi u moje recepte'}</button>
  ${m.en && !saved ? `<button class="btn s" style="margin-top:0" data-a="dsave" data-tr="1">＋ Spremi i prevedi na bosanski</button>` : ''}
  <div class="sec">Sastojci</div>${(m.en ? bsLines(m.ingredients) : m.ingredients).split('\n').map(t => isHead(t) ? `<div class="sec">${esc(headText(t))}</div>` : `<div class="item"><span class="tx">${esc(t)}</span></div>`).join('')}
  <div class="sec">Priprema</div>${metricText(m.steps).split('\n').map(s => s.trim()).filter(s => s && !/^step \d+:?$/i.test(s)).map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div>${esc(s.replace(/^\d+[.)]\s+/, ''))}</div></div>`).join('')}
  ${m.credit ? `<p class="muted cred">${esc(m.credit)}${m.link ? ` <a href="${esc(m.link)}" target="_blank" rel="noopener">Otvori izvor ↗</a>` : ''}</p>` : ''}`;
}

/* ---------- render ---------- */
function wire(root) { // nazivi polja i stanje dugmadi za čitač ekrana (VoiceOver)
  root.querySelectorAll('.field label:not([for])').forEach(l => { const i = !l.querySelector('input') && l.parentElement.querySelector('input:not([type=file]),select,textarea'); if (i) l.htmlFor = i.id = i.id || uid(); });
  root.querySelectorAll('button.chip,.seg button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
}
const VIEWS = {cookmode:vCookmode, stock:vStock, cook:vCook, recipes:vRecipes, recipe:vRecipe, edit:vEdit, shop:vShop, plan:vPlan, discover:vDiscover, dmeal:vDmeal};
function render(top) {
  applyPrefs();
  const v = ui.view || ui.tab;
  $('#main').innerHTML = VIEWS[v]();
  document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.id === ui.tab; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const n = S.shop.filter(i => !i.done).length, bd = $('#badge');
  bd.textContent = n; bd.style.display = n ? 'flex' : 'none';
  $('#tabs').style.display = v === 'edit' || v === 'cookmode' ? 'none' : 'flex';
  wire($('#main')); $('#main').querySelectorAll('.scrollx').forEach(s => { const c = s.querySelector('.chip.on'); if (c) s.scrollLeft = c.getBoundingClientRect().left - s.getBoundingClientRect().left - (s.clientWidth - c.offsetWidth) / 2; }); // odabrana oznaka ostaje vidljiva
  if (top) { window.scrollTo(0, 0); const d = v === 'plan' && ui.week === 0 && $('.day.today'); if (d && d !== $('.day')) window.scrollTo(0, d.getBoundingClientRect().top - 24); }
  if (v === 'discover') fillDiscover();
  if (v === 'cook') { lazyBg($('#main')); fillCookDisc(); }
}
/* Povratak na listu vraća i mjesto na kojem si bio. */
function goBack() {
  if (ui.view === 'cookmode') { wakeSet(false); ui.view = 'recipe'; render(true); return; }
  const y = ui.backY || 0; ui.view = ui.from === 'cook' && ui.tab === 'stock' && ui.view !== 'cook' ? 'cook' : null; ui.from = null; ui.dm = null; ui.backY = 0; render();
  const t0 = Date.now(); (function put() { window.scrollTo(0, y); if (window.scrollY < y - 2 && Date.now() - t0 < 900) requestAnimationFrame(put); })();
}
function renderKeep() { // osvježi ekran, a da se ne izgubi ono što se upravo kuca
  if (ui.view === 'edit') return; const a = document.activeElement, k = a && a.id && a.closest('#main') && 'value' in a ? [a.id, a.value, a.selectionStart] : null; render();
  if (k) { const n = document.getElementById(k[0]); if (n) { n.value = k[1]; n.focus({preventScroll:true}); try { n.setSelectionRange(k[2], k[2]); } catch {} } }
}
function draftOffer(d) {
  const r = recipe(d.id); if (r ? hsh(fullRecipe(r)) === hsh(d) : hsh({...newDraft(), id:d.id}) === hsh(d)) { DB.del('draft').catch(() => {}); return; }
  ui.oldDraft = d; modal(`<h3>Nastaviti uređivanje?</h3><p class="muted hint">Recept „${esc(d.title || 'bez naziva')}“ nije bio spremljen kad se aplikacija zatvorila.</p><button class="btn" data-a="draftok">Nastavi</button><button class="btn s" data-a="draftno">Odbaci</button>`);
}
function go(view, id) {
  if (view !== 'edit' && (!ui.view || ui.view === 'cook')) { ui.backY = window.scrollY; ui.from = ui.view; }
  ui.view = view; ui.id = id ?? null;
  if (view === 'recipe') { const r = recipe(id); if (r) { initTg(r); ui.sel = new Set(lines(r).map((raw, i) => ({raw, i})).filter(x => !isHead(x.raw) && !inStock(parseLine(x.raw).name)).map(x => x.i)); } }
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
  modal(`<h3>Nađi sliku</h3><form id="imgform" class="row"><input id="imgq" aria-label="Traži sliku" value="${esc(q)}" placeholder="npr. grilled chicken"><button class="btn" style="width:auto;margin:0;padding:12px 16px">Traži</button></form>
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
      const k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82));
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u;
  });
}
async function localize(url) { // sliku s neta spremi u smanjenom obliku (radi i offline); ako ne ide, ostavi link
  if (!url || url.startsWith('data:')) return url;
  try { const r = await fetchT(url, {mode:'cors'}, 15000); if (!r.ok) throw 0; return await resizeBlob(await r.blob()); } catch {}
  try { const r = await fetchT('https://images.weserv.nl/?w=1200&url=' + encodeURIComponent(url), {}, 15000); if (!r.ok) throw 0; return await resizeBlob(await r.blob()); } catch { return url; } // stranica ne da sliku direktno
}

/* ---------- uvoz s linka ---------- */
async function importLink(url) {
  try { // WordPress blog: recept se čita direktno, bez posrednika
    const x = await wpRecipe(url); return {...newDraft(), title:x.title, img:await localize(x.img), ingredients:bsLines(x.ingredients), steps:x.steps, ...x.rec};
  } catch {}
  let html = null, got = false;
  for (const [p, hd] of [[u => 'https://r.jina.ai/' + u, {'X-Return-Format':'html'}], [u => 'https://corsproxy.io/?url=' + encodeURIComponent(u), {}], [u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), {}]]) {
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 20000);
      const r = await fetch(p(url), {signal:ac.signal, headers:hd}); clearTimeout(tm); if (!r.ok) continue;
      const t = await r.text(); if (t.length > 3000) got = true;
      if (/schema\.org\/Recipe|"@type"\s*:\s*(\[[^\]]*)?"Recipe"/i.test(t)) { html = t; break; }
    } catch {}
  }
  if (!html) { // stranica bez oznaka za recept: pokušaj iz običnog teksta
    try { const r = await fetchT('https://r.jina.ai/' + url, {}, 20000), d = r.ok && textDraft(await r.text()); if (d) { d.url = url; d.src = new URL(url).hostname.replace(/^www\./, ''); return d; } } catch {}
    throw new Error(got ? 'norecipe' : 'fetch');
  }
  const doc = new DOMParser().parseFromString(html, 'text/html'); let rec = null;
  const find = n => { if (!n || rec) return; if (Array.isArray(n)) return n.forEach(find); if (n['@graph']) find(n['@graph']); const t = [].concat(n['@type'] || []); if (t.includes('Recipe')) rec = n; };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { find(JSON.parse(s.textContent)); } catch {} });
  if (!rec) { // rezerva: stariji sajtovi s „microdata“ oznakama
    const el = doc.querySelector('[itemtype*="schema.org/Recipe"]');
    const ip = (e, n) => [...e.querySelectorAll(`[itemprop="${n}"]`)];
    if (el && ip(el, 'recipeIngredient').concat(ip(el, 'ingredients')).length) {
      const im0 = ip(el, 'image')[0];
      rec = {name:(ip(el, 'name')[0] || {}).textContent, image:im0 && (im0.getAttribute('src') || im0.getAttribute('content')), recipeYield:(ip(el, 'recipeYield')[0] || {}).textContent,
        recipeIngredient:ip(el, 'recipeIngredient').concat(ip(el, 'ingredients')).map(x => x.textContent.trim()), recipeInstructions:ip(el, 'recipeInstructions').map(x => x.textContent.trim())};
    }
  }
  if (!rec) throw new Error('norecipe');
  const dur = s => { const m = String(s || '').match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/); return m ? (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
  const flat = x => !x ? [] : typeof x === 'string' ? dec(x).split(/\r?\n/).filter(Boolean) : Array.isArray(x) ? x.flatMap(flat) : x.itemListElement ? flat(x.itemListElement) : x.text ? flat(x.text) : [];
  let im = [].concat(rec.image || [])[0]; if (im && im.url) im = im.url;
  const d = newDraft();
  d.title = dec(rec.name); d.time = String(dur(rec.totalTime) || dur(rec.cookTime) || dur(rec.prepTime) || '');
  d.servings = ((String([].concat(rec.recipeYield || [])[0] || '').match(/\d+/) || [''])[0]);
  d.steps = metricText(flat(rec.recipeInstructions).map(s => s.replace(/^\d+[.)]\s*/, '')).join('\n'));
  d.ingredients = (/\b(the|until|into|with)\b/i.test(d.steps) ? bsLines : metricize)([].concat(rec.recipeIngredient || []).map(x => dec(x).replace(/^[▢☐□•·\-\s]+/, '')).filter(Boolean).join('\n'));
  const nu = rec.nutrition || {}, gn = x => { const v = parseFloat(String(x || '').replace(',', '.')); return v ? String(Math.round(v)) : ''; };
  d.nut = {kcal:gn(nu.calories), p:gn(nu.proteinContent), c:gn(nu.carbohydrateContent), f:gn(nu.fatContent)}; d.url = url;
  d.src = new URL(url).hostname.replace(/^www\./, ''); d.img = await localize(typeof im === 'string' ? im : '');
  return d;
}

/* ---------- tajmeri i ekran ---------- */
function drawTimers() {
  const el = $('#timers'); const now = Date.now();
  el.innerHTML = ui.timers.map(t => { const s = Math.max(0, Math.round((t.end - now) / 1000)); return `<div class="tmr ${t.done?'dn':''}"><span>⏱ ${esc(t.label)}</span><b>${t.done ? 'Gotovo!' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')}</b><button data-a="tx" data-id="${t.id}" aria-label="Ukloni tajmer">✕</button></div>`; }).join('');
  el.style.display = ui.timers.length ? 'block' : 'none';
}
function beep() {
  try { const c = ui.ac; if (c) for (let i = 0; i < 4; i++) { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .25; o.start(c.currentTime + i * .45); o.stop(c.currentTime + i * .45 + .25); } } catch {}
  try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch {}
}
function startTimer(min, label) {
  try { ui.ac = ui.ac || new (window.AudioContext || window.webkitAudioContext)(); ui.ac.resume(); } catch {}
  ui.timers.push({id:uid(), label, end:Date.now() + min * 60000, done:false}); timerTick();
  toast('Tajmer pokrenut: ' + min + ' min');
}
const timersSave = () => { try { localStorage.setItem('tmr', JSON.stringify(ui.timers)); } catch {} };
function timersLoad() { // tajmeri prežive zatvaranje aplikacije
  try { ui.timers = JSON.parse(localStorage.getItem('tmr') || '[]').filter(t => t && t.end > Date.now() - 36e5); } catch { ui.timers = []; } if (ui.timers.length) timerTick();
}
function timerTick() {
  timersSave(); if (!ui.tick) ui.tick = setInterval(() => {
    const now = Date.now(); ui.timers.forEach(t => { if (!t.done && now >= t.end) { t.done = true; timersSave(); beep(); toast('⏱ Gotovo: ' + t.label); } });
    drawTimers(); if (!ui.timers.length) { clearInterval(ui.tick); ui.tick = null; }
  }, 1000);
  drawTimers();
}
async function wakeReq() { try { ui.wake = await navigator.wakeLock.request('screen'); ui.wake.addEventListener('release', () => { ui.wake = null; }); } catch { ui.wakeOn = false; } }

/* ---------- bočni meni ---------- */
function drawerHTML() {
  const it = (a, id, ic, n, on) => `<button class="di ${on ? 'on' : ''}" data-a="${a}"${id ? ` data-id="${id}"` : ''}><span>${ic}</span>${n}</button>`;
  return `<div class="dbk" data-a="menuclose"></div><nav class="dp" aria-label="Meni">
    <div class="dme"><div class="dlogo">🍲</div><div><b>Recepti</b><small>${recN(S.recipes.length)}, ${syOn() ? 'sinhronizovano' : 'na ovom telefonu'}</small></div></div>
    <div class="dsec">Kuhanje</div>
    ${it('voice', '', '🎤', 'Glasovna naredba')}${it('cook', '', '🍳', 'Šta mogu skuhati?')}${it('rand', '', '🎲', 'Šta da kuham?')}${it('new', '', '✍️', 'Novi recept')}${it('linkask', '', '🔗', 'Uvezi s linka')}${it('pastask', '', '📋', 'Zalijepi recept')}${it('oven', '', '♨️', 'Tabela pečenja')}${it('tpl', '', '📋', 'Predlošci plana')}
    <div class="dsec">Podaci</div>
    ${it('receipt', '', '🧾', 'Račun u zalihe')}${it('qr', '', '📱', 'Poveži drugi telefon')}${it('export', '', '⬆︎', 'Sigurnosna kopija' + (bkOld() ? '<i class="w" aria-label="preporučeno">!</i>' : ''))}${it('settings', '', '⚙️', 'Postavke')}
  </nav>`;
}
function openDrawer() { const d = $('#drawer'); d.innerHTML = drawerHTML(); d.hidden = false; behind(true); requestAnimationFrame(() => { d.classList.add('open'); const b = d.querySelector('.di'); if (b) b.focus({preventScroll:true}); }); }
function closeDrawer() { const d = $('#drawer'); if (!d || d.hidden) return; d.classList.remove('open'); if ($('#modal').hidden) behind(false); setTimeout(() => { d.hidden = true; d.innerHTML = ''; }, 220); }

/* ---------- prevuci s lijeve ivice za nazad (kao na iPhoneu) ---------- */
(() => {
  let sx = 0, sy = 0, dx = 0, on = false, dec = false; const EDGE = 28;
  const main = () => $('#main');
  const can = () => ui.view && ui.view !== 'edit' && $('#modal').hidden && $('#drawer').hidden;
  addEventListener('touchstart', e => { if (e.touches.length !== 1 || !can()) return; const t = e.touches[0]; if (t.clientX > EDGE) return; sx = t.clientX; sy = t.clientY; dx = 0; on = true; dec = false; }, {passive: true});
  addEventListener('touchmove', e => {
    if (!on) return; const t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy;
    if (!dec) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; dec = true; if (Math.abs(my) > Math.abs(mx) || mx < 0) { on = false; return; } document.body.classList.add('swb'); }
    dx = Math.max(0, mx); const m = main(); m.style.transform = `translateX(${dx}px)`; m.style.boxShadow = '-8px 0 24px rgba(0,0,0,.18)';
    document.body.style.setProperty('--swb', Math.min(1, dx / innerWidth));
  }, {passive: true});
  const end = () => {
    if (!on) return; on = false; const m = main(); if (!dec) return;
    const go = dx > Math.min(110, innerWidth * .3);
    m.style.transition = 'transform .2s ease-out'; m.style.transform = go ? `translateX(${innerWidth}px)` : '';
    setTimeout(() => { m.style.transition = ''; m.style.transform = ''; m.style.boxShadow = ''; document.body.classList.remove('swb'); if (go) goBack(); }, 200);
  };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
})();

/* ---------- pokreti: tabovi, meni, prozori, lista ---------- */
const TABS = ['recipes', 'shop', 'stock', 'plan', 'discover'];
function actToast(text, label, fn, ms = 6000) { toast(text); const t = $('#toast'), b = document.createElement('button'); b.textContent = label; b.className = 'tu'; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, ms); b.onclick = () => { t.hidden = true; fn(); }; t.append(' ', b); }
function undoToast(text, undo) { actToast(text, 'Vrati', () => { undo(); save(); render(); }); }
(() => {
  let g = null; const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true; return false; };
  const kind = e => {
    const el = e.target, x = e.touches[0].clientX; if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return null;
    if (!$('#modal').hidden) { const sh = el.closest('.sheet'); return sh && !wide(el) && !el.closest('video,canvas') ? {k:'sheet', el:sh, top:sh.scrollTop <= 0} : null; }
    if (!$('#drawer').hidden) return {k:'drawer', el:$('#drawer .dp')};
    if (ui.view) return null; if (x <= 28) return {k:'menu'};
    if (wide(el)) return null; const row = ui.tab === 'shop' && el.closest('.paper .item'), btn = row && row.querySelector('[data-a=tshop]');
    if (btn) return {k:'row', el:row, id:btn.dataset.id}; if (ui.tab === 'plan' && el.closest('.top')) return {k:'week', el:el.closest('.top')}; return {k:'tab', el:$('#main')};
  };
  addEventListener('touchstart', e => { g = null; if (e.touches.length !== 1 || document.body.classList.contains('swb')) return; const k = kind(e); if (k) g = {...k, x:e.touches[0].clientX, y:e.touches[0].clientY, t:performance.now(), dx:0, dy:0, on:false}; }, {passive:true});
  addEventListener('touchmove', e => {
    if (!g) return; if (e.touches.length !== 1) { drop(); return; } g.dx = e.touches[0].clientX - g.x; g.dy = e.touches[0].clientY - g.y; const ax = Math.abs(g.dx), ay = Math.abs(g.dy);
    if (!g.on) {
      if (ax < 10 && ay < 10) return; const ok = g.k === 'sheet' ? g.top && g.dy > 0 && ay > ax * 1.3 : ax > ay * 1.6 && !(g.k === 'drawer' && g.dx > 0) && !(g.k === 'menu' && g.dx < 0);
      if (!ok) { g = null; return; } g.on = true; if (g.el) g.el.style.transition = 'none'; if (g.k === 'row') g.el.classList.add('swi');
    }
    if (e.cancelable) e.preventDefault();
    if (g.k === 'sheet') g.el.style.transform = `translateY(${Math.max(0, g.dy)}px)`;
    else if (g.k === 'drawer') g.el.style.transform = `translateX(${Math.min(0, g.dx)}px)`;
    else if (g.k === 'row') { g.el.style.transform = `translateX(${g.dx}px)`; g.el.classList.toggle('go', Math.abs(g.dx) > 90); }
    else if (g.k === 'week') g.el.style.transform = `translateX(${g.dx * .4}px)`;
    else if (g.k === 'tab') { const i = TABS.indexOf(ui.tab), end = g.dx < 0 && i === TABS.length - 1; g.el.style.transform = `translateX(${g.dx * (end ? .15 : .55)}px)`; g.el.style.opacity = String(1 - Math.min(.45, ax / innerWidth)); }
  }, {passive:false});
  const clear = el => { if (!el) return; el.style.transition = calm() ? '' : 'transform .18s ease-out, opacity .18s'; el.style.transform = ''; el.style.opacity = ''; el.classList.remove('swi', 'go'); setTimeout(() => { el.style.transition = ''; }, 200); };
  const drop = () => { const x = g; g = null; if (x && x.on) clear(x.el); };
  const end = () => {
    const x = g; if (!x) return; if (!x.on) { g = null; return; } const quick = performance.now() - x.t < 280, d = x.k === 'sheet' ? x.dy : Math.abs(x.dx), go = d > (x.k === 'row' ? 90 : quick ? 45 : x.k === 'sheet' ? 120 : 80);
    addEventListener('click', stop, {capture:true, once:true}); setTimeout(() => removeEventListener('click', stop, true), 60); if (!go) { drop(); return; } g = null;
    if (x.k === 'sheet') { x.el.style.transition = 'transform .16s ease-in'; x.el.style.transform = 'translateY(100%)'; setTimeout(() => { if (x.el.isConnected) closeModal(); }, calm() ? 0 : 150); }
    else if (x.k === 'drawer') { x.el.style.transition = ''; x.el.style.transform = ''; closeDrawer(); }
    else if (x.k === 'menu') openDrawer();
    else if (x.k === 'week') { clear(x.el); ui.week += x.dx < 0 ? 1 : -1; render(); }
    else if (x.k === 'row') {
      const i = S.shop.find(y => y.id === x.id); if (!i) { clear(x.el); return; }
      if (x.dx < 0) { const at = S.shop.indexOf(i); S.shop.splice(at, 1); save(); render(); undoToast(`Obrisano: ${i.name}`, () => S.shop.splice(at, 0, i)); } else { i.done = !i.done; save(); render(); }
    } else {
      const i = TABS.indexOf(ui.tab) + (x.dx < 0 ? 1 : -1), m = x.el; if (i < 0) { clear(m); openDrawer(); return; } if (i >= TABS.length) { clear(m); return; }
      ui.tab = TABS[i]; ui.view = null; m.style.transition = 'none'; render(true); m.style.opacity = ''; if (calm()) { m.style.transform = ''; m.style.transition = ''; return; }
      m.style.transform = `translateX(${x.dx < 0 ? 40 : -40}%)`; m.getBoundingClientRect(); m.style.transition = 'transform .2s ease-out'; m.style.transform = ''; setTimeout(() => { m.style.transition = ''; }, 220);
    }
  };
  const stop = e => { e.stopPropagation(); e.preventDefault(); };
  addEventListener('touchend', end); addEventListener('touchcancel', drop);
})();

/* ---------- QR za povezivanje drugog telefona ---------- */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function loadQR() { return window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function qrSheet() {
  if (!syOn()) { modal(`<h3>Poveži drugi telefon</h3><p class="muted" style="font-size:14px;line-height:1.5">Prvo uključi sinhronizaciju u Postavkama (besplatno, preko Supabase). Onda ovdje dobiješ QR kod: drugi telefon ga skenira i odmah je povezan, bez prepisivanja ključeva.</p><button class="btn" data-a="settings">⚙️ Otvori Postavke</button>`); return; }
  const link = location.origin + location.pathname + '#povezi=' + b64u(JSON.stringify({u:SY.url, k:SY.key, c:SY.code}));
  modal(`<h3>Poveži drugi telefon</h3><div class="qrb" id="qrb"><div class="spin">Pravim QR…</div></div>
  <div class="step"><span class="n">1</span><div>Na drugom telefonu skeniraj kod kamerom.</div></div>
  <div class="step"><span class="n">2</span><div>Otvori link u Safariju i potvrdi „Poveži“.</div></div>
  <div class="step"><span class="n">3</span><div>Share → „Dodaj na početni ekran“.</div></div>
  <p class="warnbox" style="font-size:13px">🔒 Ovaj kod daje pristup tvojim receptima, kupovini i zalihama. Pokaži ga samo ukućanima.</p>`);
  try { await loadQR(); const q = qrcode(0, 'L'); q.addData(link); q.make(); const b = $('#qrb'); if (b) b.innerHTML = q.createSvgTag({cellSize:5, margin:2, scalable:true}); }
  catch { const b = $('#qrb'); if (b) b.innerHTML = '<p class="muted">QR se ne može napraviti bez interneta. Probaj ponovo kad budeš online.</p>'; }
}
async function checkJoin() {
  const m = location.hash.match(/^#povezi=([\w-]+)/); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const o = JSON.parse(unb64u(m[1])); if (!/^https:\/\//.test(o.u) || !o.k || !o.c) throw 0;
    ui.join = o;
    modal(`<h3>Poveži ovaj telefon?</h3><p class="muted" style="font-size:14px;line-height:1.5;margin-bottom:10px">Ovaj telefon će dijeliti recepte, kupovinu i zalihe s telefonom s kojeg si skenirao QR kod.${S.recipes.length || S.stock.length || S.shop.length ? ' Na ovom telefonu već ima podataka: pitat ću te koje da zadržiš.' : ''}</p>
    <button class="btn" data-a="joinok">Poveži</button><button class="btn s" data-a="joinno">Odustani</button>`);
  } catch { toast('QR kod nije ispravan'); }
}

/* ---------- sigurnosna kopija ---------- */
const bkDone = () => { S.prefs.bk = Date.now(); save(); };
const bkOld = () => !syOn() && S.recipes.length >= 5 && Date.now() - (S.prefs.bk || 0) > 30 * 864e5;
function bkRemind() { // najviše jednom sedmično, i samo ako nema sinhronizacije
  let t = 0; try { t = +localStorage.getItem('bkr') || 0; } catch {} if (!bkOld() || Date.now() - t < 7 * 864e5 || !$('#modal').hidden) return;
  try { localStorage.setItem('bkr', Date.now()); } catch {} actToast('Recepti su samo na ovom telefonu.', 'Spremi kopiju', exportData, 10000);
}
async function exportData() {
  const blob = new Blob([JSON.stringify(S)], {type:'application/json'}), name = 'recepti-' + dkey(new Date()) + '.json';
  const file = new File([blob], name, {type:'application/json'});
  if (navigator.canShare && navigator.canShare({files:[file]})) { try { await navigator.share({files:[file], title:'Recepti – kopija'}); bkDone(); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); bkDone();
}
async function settingsSheet() {
  modal(`<h3>Postavke</h3><button class="btn s" style="margin-top:0" data-a="export">⬆︎ Spremi sigurnosnu kopiju</button>
  <label class="btn s">⬇︎ Vrati iz kopije<input id="impfile" type="file" accept=".json,application/json" hidden></label>
  <button class="btn s" data-a="snaps">Automatske kopije na telefonu</button>
  <p class="muted" style="font-size:13px;line-height:1.45;margin-top:10px">Bez sinhronizacije su podaci samo na ovom telefonu. Povremeno spremi kopiju (npr. u iCloud Drive).${S.prefs.bk ? ' Zadnja kopija: ' + new Date(S.prefs.bk).toLocaleDateString('bs') + '.' : ''}</p><p class="muted" id="stor" style="font-size:12px;margin-top:8px"></p>
  <div class="sec">Slike</div>
  <button class="btn s" style="margin-top:0" data-a="imgup">Izoštri slike spremljenih recepata</button>
  <div class="sec">Izgled</div>
  <div class="chips">${[['auto','Automatski'],['light','Svijetla'],['dark','Tamna']].map(([k, n]) => `<button class="chip ${(S.prefs.theme || 'auto') === k ? 'on' : ''}" data-a="theme" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="chips">${[['m','Normalan tekst'],['l','Veći'],['xl','Najveći']].map(([k, n]) => `<button class="chip ${(S.prefs.fs || 'm') === k ? 'on' : ''}" data-a="fs" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="sec">Meso u „Otkrij“</div>
  <div class="chips"><button class="chip ${showBeef() ? 'on' : ''}" data-a="tgl" data-id="beef">Govedina i teletina: ${showBeef() ? 'prikaži' : 'sakrij'}</button><button class="chip ${showPork() ? 'on' : ''}" data-a="tgl" data-id="pork">Svinjetina: ${showPork() ? 'prikaži' : 'sakrij'}</button></div>
  <div class="sec">Sinhronizacija između uređaja (nije obavezno)</div>` + (syOn()
    ? `<p class="muted" id="systatus" style="font-size:13px;margin-bottom:8px">${SY.at ? 'Zadnje: ' + new Date(SY.at).toLocaleString('bs') : ''}</p>
       <div class="field"><label>Tvoj kod (upiši ga na drugom uređaju)</label><input readonly value="${esc(SY.code)}" onfocus="this.select()"></div>
       <button class="btn" data-a="qr">📱 QR za drugi telefon</button><button class="btn s" data-a="synow">↻ Sinhroniziraj sada</button><button class="link d" data-a="syoff">Isključi sinhronizaciju</button>`
    : `<p class="muted" style="font-size:13px;line-height:1.5;margin-bottom:10px">Besplatno preko Supabase: 1) napravi projekt na supabase.com, 2) u „SQL Editor“ zalijepi SQL ispod i klikni Run, 3) u Settings → API kopiraj „Project URL“ i „anon public“ ključ i upiši ih ovdje. Na drugom uređaju upiši isti URL, ključ i kod.</p>
       <button class="btn s" style="margin-top:0" data-a="sysql">Kopiraj SQL</button>
       <div class="field"><label>Project URL</label><input id="sy-url" inputmode="url" placeholder="https://xxxx.supabase.co"></div>
       <div class="field"><label>anon public ključ</label><input id="sy-key" placeholder="eyJ…"></div>
       <div class="field"><label>Kod (ostavi ovaj ili upiši kod s drugog uređaja)</label><input id="sy-code" value="${(crypto.randomUUID ? crypto.randomUUID() : uid() + uid() + uid()).replace(/-/g, '')}"></div>
       <button class="btn" data-a="syon">Uključi sinhronizaciju</button><p class="muted" id="systatus" style="font-size:12px"></p>`) + `<div class="sec">O aplikaciji</div><p class="muted hint">Verzija ${APP_V}. Besplatna, bez reklama i praćenja. Recepti u Otkrij: UniTools (CC BY-SA 4.0), TheMealDB, DummyJSON i blogovi s linkom na izvor; fotografije: Wikimedia Commons i UniTools; prevođenje: MyMemory; čitanje slika: Tesseract (Apache 2.0); govor: NVIDIA model (CC BY 4.0); slova: Baloo 2, Caveat i Nunito (OFL).</p>${logGet().length ? '<button class="btn s" data-a="errs">Kopiraj zapis grešaka</button>' : ''}`);
  try { const e = await navigator.storage.estimate(); const el = $('#stor'); if (el) el.textContent = `Zauzeto: ${(e.usage / 1048576).toFixed(1)} MB, ${recN(S.recipes.length)}`; } catch {}
}

/* ---------- zalihe (dodavanje), predlošci, nasumični prijedlog, izgled ---------- */
const stockType = i => i.aisle || aisleOf(i.name);
function stockQty(i) { if (i.q == null) return ''; const [q, u] = showQty(i.q, i.u); return [fmt(q), unitForm(u, q)].filter(Boolean).join(' '); }
function stockAdd(name, q, u, exp, aisle) {
  const ex = S.stock.find(x => !x.op && sameItem(x.name, name) && (x.u || '') === (u || '') && (x.q == null) === (q == null));
  if (ex) { if (q != null) ex.q += q; if (exp && (!ex.exp || exp < ex.exp)) ex.exp = exp; return; }
  S.stock.push({id:uid(), name, q:q == null ? null : q, u:u || '', exp, aisle, added:dkey(new Date())});
}
function moveToStock(items) {
  items.forEach(i => { const a = i.aisle || aisleOf(i.name); stockAdd(i.name, i.qty, i.unit, SHELF[a] ? addDays(SHELF[a]) : '', a); });
  const ids = new Set(items.map(i => i.id)); S.shop = S.shop.filter(i => !ids.has(i.id)); save();
}
function inStock(name) { return S.stock.some(i => covers(i.name, name)); }
function cookedText(r) {
  const c = r.cooked || []; if (!c.length) return 'Još nisi označio/la da si ovo kuhao/la.';
  const d = new Date(c[c.length - 1] + 'T00:00:00');
  return `Kuhano ${c.length}× · zadnji put ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}.`;
}
function applyPrefs() {
  const p = S.prefs || {}, h = document.documentElement;
  if (p.theme === 'light' || p.theme === 'dark') h.dataset.theme = p.theme; else h.removeAttribute('data-theme');
  h.dataset.fs = p.fs || 'm'; h.dataset.v = ui.view || ui.tab;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(h).getPropertyValue('--bg').trim();
}
async function shareShop() {
  const open = S.shop.filter(i => !i.done); if (!open.length) { toast('Lista je prazna'); return; }
  const txt = AISLES.map(([k, e, n]) => { const it = open.filter(i => (i.aisle || 'other') === k); return it.length ? `${e} ${n}\n` + it.map(i => '• ' + shopText(i)).join('\n') : ''; }).filter(Boolean).join('\n\n');
  if (navigator.share) { try { await navigator.share({title:'Kupovina', text:txt}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt); toast('Lista kopirana'); } catch { ask('Kopiraj listu', '', {input:'Označi i kopiraj', value:txt.replace(/\n+/g, ', '), ok:'Gotovo'}); }
}
function randSheet() {
  const q = ui.filter; let pool = S.recipes.filter(r => q === 'all' || (q === 'fav' ? r.fav : (r.tags || []).includes(q)));
  if (!pool.length) { toast('Nema recepata za prijedlog'); return; }
  if (pool.length > 1 && ui.lastRand) pool = pool.filter(r => r.id !== ui.lastRand);
  const r = pool[Math.floor(Math.random() * pool.length)]; ui.lastRand = r.id;
  modal(`<h3>Šta da kuham? 🎲</h3><div class="hero" ${img(r.img)}>${r.img ? '' : '🍽️'}</div><h2>${esc(r.title)}</h2>
  <div class="chips">${r.time ? `<span class="chip">${esc(r.time)} min</span>` : ''}${r.rating ? `<span class="chip">★ ${r.rating}</span>` : ''}${(r.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
  <button class="btn" data-a="ropen" data-id="${r.id}">Otvori recept</button><button class="btn s" data-a="rand">Drugi prijedlog</button>`);
}
function weekEntries(off) {
  const st = weekStart(off);
  return [0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(st); d.setDate(d.getDate() + i); const day = S.plan[dkey(d)] || {}, o = {};
    SLOTS.forEach(([s]) => { const e = planEntry(day[s]); if (e && recipe(e.id)) o[s] = {id:e.id, f:e.f}; }); return o; });
}
function applyDays(days, over) {
  const st = weekStart(ui.week); let n = 0;
  days.forEach((o, i) => { const d = new Date(st); d.setDate(d.getDate() + i); const k = dkey(d);
    Object.keys(o).forEach(s => { if (!recipe(o[s].id)) return; const day = (S.plan[k] = S.plan[k] || {}); if (over || !planEntry(day[s])) { day[s] = {...o[s]}; n++; } }); });
  save(); return n;
}
function tplSheet() {
  modal(`<h3>📋 Predlošci sedmice</h3>` + ((S.templates || []).map(t => `<div class="item"><button class="sp" style="text-align:left" data-a="tplapply" data-id="${t.id}">${esc(t.name)}</button><button class="link d" data-a="tpldel" data-id="${t.id}">✕</button></div>`).join('') || '<p class="muted" style="margin-bottom:8px">Još nema predložaka.</p>') +
    `<p class="muted" style="font-size:12px;margin:8px 0">Dodir na predložak ga primjenjuje na sedmicu koju gledaš.</p><button class="btn" data-a="tplsave">＋ Spremi ovu sedmicu kao predložak</button>`);
}

/* ---------- metričke jedinice i prevođenje ---------- */
const metricize = t => String(t || '').split('\n').map(metricLine).join('\n'); // šolje i unce u grame, vidi dodaci.js
async function mm(q, pair = 'Autodetect|bs') {
  const r = await fetchT('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=' + pair), j = await r.json();
  const t = j.responseData && j.responseData.translatedText;
  if (j.responseStatus != 200 || !t || /MYMEMORY WARNING|QUERY LENGTH|INVALID/i.test(t)) throw new Error('mm');
  return t;
}
async function translateLines(ls, pair) { return translateLinesP(ls, q => mm(q, pair)); }
async function translateLinesP(ls, mm) {
  const out = []; let i = 0;
  while (i < ls.length) {
    const batch = []; let len = 0;
    while (i < ls.length && (!batch.length || len + ls[i].length + 1 <= 450)) { batch.push(ls[i]); len += ls[i].length + 1; i++; }
    if (batch.length === 1 && batch[0].length > 450) { // dugačak red: prevedi po rečenicama
      let tr = '', cur = '';
      for (const p of batch[0].match(/[^.!?]+[.!?]*\s*/g) || [batch[0]]) { if (cur && (cur + p).length > 450) { tr += await mm(cur); cur = ''; } cur += p; }
      out.push(tr + (cur ? await mm(cur) : ''));
    } else {
      const t = (await mm(batch.join('\n'))).split('\n');
      if (t.length === batch.length) out.push(...t); else for (const l of batch) out.push(await mm(l));
    }
  }
  return out;
}

/* ---------- zalihe i „šta mogu skuhati“ ---------- */
const EXPOPT = [[0,'Bez roka'],[2,'Rok: 2 dana'],[3,'Rok: 3 dana'],[5,'Rok: 5 dana'],[7,'Rok: 1 sedmica'],[14,'Rok: 2 sedmice'],[30,'Rok: 1 mjesec'],[90,'Rok: 3 mjeseca'],[180,'Rok: 6 mjeseci']];
const SHELF = {produce:7, meat:3, fish:2, dairy:7, bakery:4, frozen:90}; // procjena roka u danima; ostalo bez roka
function todayD() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function daysLeft(exp) { return exp ? Math.round((new Date(exp + 'T00:00:00') - todayD()) / 86400000) : null; }
function addDays(n) { const d = todayD(); d.setDate(d.getDate() + n); return dkey(d); }
function expBadge(it) {
  const n = daysLeft(it.exp); if (n === null) return '';
  const d = new Date(it.exp + 'T00:00:00'), ds = d.getDate() + '.' + (d.getMonth() + 1) + '.';
  if (n < 0) return `<span class="pill bad">istekao ${ds}</span>`;
  if (n === 0) return `<span class="pill bad">ističe danas</span>`;
  if (n <= 3) return `<span class="pill warn">još ${n} d</span>`;
  return `<span class="pill">${ds}</span>`;
}
const stockSorted = () => [...S.stock].sort((a, b) => { const x = daysLeft(a.exp), y = daysLeft(b.exp); return (x === null ? 1e9 : x) - (y === null ? 1e9 : y) || a.name.localeCompare(b.name); });
const expiring = (n = 3) => S.stock.filter(i => { const d = daysLeft(i.exp); return d !== null && d <= n; }).sort((a, b) => a.exp < b.exp ? -1 : a.exp > b.exp ? 1 : 0);
// mjesto u kuhinji se samo prikazuje (izvodi se iz vrste namirnice), podaci se ne mijenjaju
const LOCS = [['all','Sve'],['fridge','🧊 Frižider'],['freezer','❄️ Zamrzivač'],['pantry','🥫 Špajz']];
const locOf = i => { const a = stockType(i); return a === 'frozen' ? 'freezer' : ['meat','fish','dairy','produce'].includes(a) ? 'fridge' : 'pantry'; };
/* ---------- glasovne naredbe ----------
   Govor pretvara u tekst telefon (mikrofon u aplikaciji ili na tastaturi), a naredbu razumije ovaj kod, bez AI servisa. */
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>';
const MICB = `<button class="burg" data-a="voice" aria-label="Glasovna naredba">${MIC}</button>`;
const V_NUM = {jedan:1, jedna:1, jedno:1, jednu:1, jednog:1, en:1, ena:1, eno:1, enega:1, dva:2, dvije:2, dve:2, dvi:2, tri:3, cetiri:4, cetri:4, stiri:4, pet:5, sest:6, sedam:7, sedem:7, osam:8, osem:8, devet:9, deset:10, dvanaest:12, petnaest:15, dvadeset:20, trideset:30, pedeset:50, sto:100, dvjesto:200, dvesto:200, dvjesta:200, tristo:300, petsto:500, petstotina:500, jedanaest:11, trinaest:13, cetrnaest:14, sesnaest:16, sedamnaest:17, osamnaest:18, devetnaest:19, cetrdeset:40, sezdeset:60, sedamdeset:70, osamdeset:80, devedeset:90, sesto:600, seststo:600, sedamsto:700, osamsto:800, devetsto:900, cetiristo:400, cetristo:400, dvajset:20, stirideset:40, petdeset:50, hiljadu:1000, tisucu:1000, pola:.5, pol:.5, po:.5, cetvrt:.25, cetrt:.25};
const V_UNIT = [[/^gram\w*$/, 'g'], [/^kil(a|e|o|u|i|ca|ce|cu|ogram\w*)$/, 'kg'], [/^lit(ar|er|ra|re|ri|ro|ru|rov|ara|arsk\w+|rica|ricu)$/, 'l'], [/^(dek\w{0,2}|dekagram\w*|dkg)$/, 'dag'], [/^(deci|decilit\w+)$/, 'dl'], [/^mililit\w+$/, 'ml'], [/^(kos|kosa|kose|kosov|kosi|komadic\w*)$/, 'kom']];
/* šta se traži: glagoli iz bosanskog, hrvatskog, srpskog i slovenskog, s žargonom (bez kvačica, đ = d) */
const V_DEL = /^(izbri[sš]|izbrs|zbris|pobris|obris|bris(i|at|ati|em)$|delete$|remove$|makn|mici|ukloni|uklonit|odstran|otkloni|skini|skinit|skidaj|izbac|zbac|baci$|baca|bacit|bacio|bacil|bacen|hit(i|it|io|il|ila)$|odvrz|odvrg|vrzi|vrgel|vrgl|potros|utros|trosi|porab|iskorist|pojed|pojel|pojeo|pojil|pojest|izjel|izjeo|izila|izio$|popi(o|la|li|smo|l|le|t|ti|jen\w*)$|spi(o|la|li|l)$|smaz(ao|al)|slisti|pokrk|krkn|zdera|sazvak|satr(o|la|li)$|roknu|dokrajc|zavrsi(o|la|lo|li|l)$|skuha(o|la|li|l)$|spek(ao|la|li|el)$|ispek(ao|la|li)$|nesta(o|l|la|lo|li|ne|je)$|ponesta|zmanjka|zmanka|usfali|nema$|nemam|nemamo|nimam|nimamo|nejma|istek|potek(el|la|lo)$|pokvar|propa(o|la|lo|li|l|del|dla)$|ubudal|ubudav|upljesniv|plesniv|splesn|usmrd|skisl[oia]$|uskis|rijesi$|resi$|otaras|gotovo$|gotov$|kaput$|fertik|fertig|konec$|kraj$)/;
const V_GOT = /^(kupio|kupila|kupili|kupilo|kupil|kupija|kupla|kupel|dokupi(o|la|li|l)$|done(o|la|li|sel|sla|sli)$|doni(o|jel\w+)$|prines(el|la|li)$|uze(o|la|li)$|uzel|vzel|pazari(o|la|li)$|nabavi(o|la|li|l)$|dobi(o|la|li|l)$|nakup(il\w*|ovala?)$|stig(ao|la|lo|li)$)/;
const V_BUY = /^(treba|trebam|trebace|potrebn|potrebuj|potrebuje|rabi$|rabim|rabimo|rabili|kupi$|kupit|kupimo|kupite|kupuj|dokupi$|nabavi$|nabavit|nabavimo|fali$|fale$|falice|manjka$|manjkaju|nedostaj|uzmi|uzmem|uzet$|uzeti$|uzmimo|vzemi|vzet|pazari$|spazari|poruci|naruci)/;
const V_ADD = /^(dodaj|dodat|dodam|dodamo|pridaj|ubaci|ubacit|stavi|stavl|stavit|postavi|metni|metnu|metn|turi$|turit|deni$|strpaj|trpaj|spremi$|spremit|spremila|spravi|pospravi|upis|unesi|unest|zapis|napis|zabilj|zabelez|vpis|imam)$|^(dodaj|dodat|stavi|ubaci|upis|unes|zapis|napis|zabilj|zabelez|vpis|pospravi|metn)/;
const vtype = f => V_GOT.test(f) ? 'got' : V_DEL.test(f) ? 'del' : V_BUY.test(f) ? 'buy' : f !== 'imam' && V_ADD.test(f) ? 'add' : '';
const V_LIST = /^(list(a|e|i|u|o|om|ek|ku|ka|ic\w*)|spis(ak|ek|k\w*)|popis\w*|kupovin\w*|kupovanj\w*|kosaric\w*|seznam\w*|nakup(a|u|e|ov\w*)?|soping\w*|shopping\w*|cedulj\w*)$/;
const V_HOME = /^(zalih\w*|zalog\w*|friz\w*|fridz\w*|hladnjak\w*|hladiln\w*|zamrzivac\w*|zamrzoval\w*|zmrzoval\w*|ledenic\w*|skrinj\w*|spajz\w*|smocnic\w*|shramb\w*|ostav(a|e|u)|kredenc\w*|kuhinj\w*)$/;
const V_BOX = /^(flas\w*|boc(a|e|u|i|ic\w*)|steklenic\w*|tegl\w*|kozar\w*|vrecic\w*|vreck\w*|vrec(a|e|u)|kes(a|e|u|ic\w*)|paket\w*|pakov\w*|pakl\w*|tabl(a|e|u|ic\w*)|tetrapak\w*|kutij\w*|skatl\w*|karton\w*|gajb\w*|konzerv\w*|limenk\w*|glavic\w*|vezic\w*|plocevink\w*)$/;
const V_FILL = new Set('sam sem smo je su si ste bi molim te mi nam me se da li ja mu vise vec vise sve svu svo svi vse vso jos se opet spet i a pa ti to ta tu ono ono ovo onaj onu one ova ima imam imamo imas imate iz sa s na u v z hej ej ok okej hajde ajde ajd daj dajte moze mozes mores prosim zelim hocu hocem ocu sad sada zdaj danas danes jucer juce vceraj sutra jutri jel jeli dal ga ih jih jo kuci doma malo par neki neku nekoliko ostalo ostal ostala ostali koliko kolko kolk van ven vun vani napolje dolje dol gore bas samo tamo zadnji zadnje zadnju zadnja posljednje posljednju bilo bila mora moram moramo moras treba li ce cu cemo ipak brate brt bre bolan buraz stari alo kao oni nas nase moj moje moju frizideru bona ba ali kaj kar ne nemoj nemojte necu nocem jeste'.split(' '));
const V_PREP = /^(iz|sa|s|na|u|z|v|za|moj\w*|nas\w*|od)$/;
const vf = w => fold(w).replace(/dj/g, 'd');
/* isto jelo, razna imena: s lijeve strane kako se kaže, s desne zajednički naziv za poređenje */
const V_PHR = [[/^zelen[aeu]$/g, 'celer'], [/\b(bijel|bel|bil)\w* luk\w*/g, 'cesnjak'], [/\b(crn|crven|cerven)\w* luk\w*/g, 'luk'], [/\b(mlet|mljeven|mleven|samljeven)\w* mes\w*/g, 'mljeveno meso'], [/\bsvinjsk\w* mes\w*/g, 'svinjetina'], [/\b(pilec|piscanc)\w* mes\w*/g, 'piletina'], [/\b(govej|goved|junec|junes)\w* mes\w*/g, 'junetina'], [/\btelec\w* mes\w*/g, 'teletina'], [/\bpurec\w* mes\w*/g, 'puretina'], [/\b(pecilni prasek|pras(ak|ka|ku) za pecivo|bekpulver|backpulver)\b/g, 'prasak pecivo'], [/\b(wc|toaletni|toalet|klo) ?papir\w*/g, 'toaletni papir'], [/\b(svjez|svez|mlad)\w* sir\w*/g, 'skuta'], [/\bsu(h|v)\w* grozd\w*/g, 'grozdice']];
const V_SYN = `krompir=krompir|krumpir|kumpir|krtol|kartof;paradajz=paradajz|paradaj|rajcic|pomidor|pomodor|paradiznik;mlijeko=mlijek|mlek|mlik|mljek|mlec$;hljeb=hljeb|hleb|kruh|kruv|leb$|leba$|lebac|struca|strucu|vekn;jaja=jaj;luk=luk$|luka$|lukov|kapul|cebul;cesnjak=cesnjak|cesnj?ak|cesan$|cesna$|cesen$|saransak;tresnja=tresnj|cesnj;visnja=visnj;mrkva=mrkv|sargarep|karot|korenj|korenc;kukuruz=kukuruz|koruz|kuruz;grah=grah$|graha$|grahu$|pasulj|fizol|fazol|bazulj;grasak=grasak|graska|grasek|biz(i|a|e)$|bizo;kupus=kupus|zelj|kapuz;krastavac=krastav|kumar;tikvica=tikvic|buck|cukin;patlidzan=patlidz|jajcev|melanc|melanz|balanc;breskva=bresk|prask;kajsija=kajsij|marelic|zerdel|armelin;sljiva=sljiv|sliv|cespl;lubenica=lubenic|karpuz|bostan;narandza=narandz|naranc|pomorand|portok;limun=limun|limon|citron;kruska=krus(k|ak)|hrus(k|ak);jabuka=jabuk|jabol|jabuc;grozde=grozd(e|a|u|je|ja)$;grozdice=grozdic|rozin;skuta=skut;vrhnje=vrhnj|smetan|pavlak|mileram;maslac=masla|puter|putar|maslo;junetina=junet|goved;teletina=telet;svinjetina=svinjet|svinjin;piletina=pilet|pile$|piscan|kokosj|kuretin;puretina=puret|curet|curk|puran;mljeveno meso=fasir|mljevenjak;sunka=sunk;slanina=slanin|spek|panceta|speh;hrenovka=hrenov|virsl;kobasica=kobas|klobas;salama=salam;brasno=brasn|muk(a|e|u)$|mok(a|e|o|u)$;secer=secer|cukar|cukor|cuker|cukr|sladkor|slador;sol=so$|sol$|soli$|soljo$;ulje=ulj|olj|zejtin|uje$;ocat=ocat|oct(a|u)$|sirce|jesih|kvasin|kis$|kisa$;papar=papar|papra|biber|poper|popra;riza=riz|pirin|oriz$;tjestenina=tjesten|testen|makaron|pasta$|paste$|pastu$|pasto$;spagete=spaget|spaget;kafa=kaf(a|e|u|i|ica|icu)$|kav(a|e|u|o|ica|icu)$|kahv;caj=caj$|caja$|cajev|caji$;voda=vod(a|e|u|o)$;sok=sok$|soka$|sokov|sokic|dzus|dus$|dusa$;pivo=piv(o|a|e|u|ce|ca|i)$|pivk|pivsk;vino=vin(o|a|u|a|ce)$;kikiriki=kikirik|arasid;ljesnjak=ljesnj|lesnj|lesnik;orasi=ora(h|s)|oreh|orih;badem=badem|mandelj|mandlj;dzem=dzem|dem$|dema$|pekmez|marmelad;cokolada=cokolad|coksa|cokol(ino)?$;jogurt=jogurt|jogurat;gljive=gljiv|pecurk|sampinjon|gob(a|e|ice|ic)$|sampin;spinat=spinat|spanac|spenac|spanak;blitva=blitv|mangold;salata=salat|solat;persun=persun|petersilj|petrusimul|perzun;senf=senf|gorcic|gorusic;kecap=kecap|ketchup;majoneza=majonez|majonz;kvasac=kvas(ac|ca|cu|a)?$|germ(a|e|u)$|gern;palenta=palent|polent|pur(a|e|u)$|zganc;leca=lec(a|e|u|i|o)$|sociv;slanutak=slanut|cicerik|leblebij|naut$;sir=sir(a|u|om|i|ev|eva)?$;meso=mes(o|a|u|om)$;riba=rib(a|e|u|o|ica|icu)$;med=med(a|u|om)?$;banana=banan;jagoda=jagod;malina=malin;keks=keks|piskot;sladoled=sladoled;ajvar=ajvar;kajmak=kajmak;pomfrit=pomfri;deterdzent=deterdz|detergent|deterg;sapun=sapun|mil(o|a)$;celer=celer;pasteta=pastet;sardine=sardin|srdel;tuna=tun(a|e|u|o|j\w*)$`
  .split(';').map(x => { const [k, v] = x.split('='); return [k, new RegExp('^(' + v + ')')]; });
const vadj = f => f.length > 5 && /(ec[aeiou]|sk[oi]|[^aeiou]n[oiaeu]|ov[aoei]?|ev[aoei]?)$/.test(f) && !/^(brasn|mlec|zelen|jajcev|fizol|cajev|sokov|sirev)/.test(f); // „čokoladno“, „pileća“: pridjev, ne namirnica
const vcanon = n => { let t = vf(n); V_PHR.forEach(([re, to]) => { t = t.replace(re, to); }); return t.split(' ').map(w => { if (vadj(w)) return w; const h = V_SYN.find(([, re]) => re.test(w)); return h ? h[0] : w; }).join(' '); };
const vstems = n => stems(vcanon(n));
const vkey = n => vstems(n).join(' ');
/* spajanje istih artikala na listi i u zalihama: strožije, „paprika“ i „mljevena paprika“ ostaju odvojene */
const K_OWN = new Set(['tjestenina', 'vrhnje', 'dzem', 'junetina', 'tikvica', 'gljive', 'cokolada', 'salata', 'kobasica', 'palenta', 'celer', 'sapun', 'skuta', 'caj', 'keks']);
const kcut = w => w.length > 3 ? w.replace(/(ega|oga|ima|ama|om|em|og|eg|oj|ih|a|e|i|o|u)$/, '') : w;
const skey = memo(n => {
  let t = vf(n).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' '); V_PHR.forEach(([re, to]) => { if (to !== 'skuta') t = t.replace(re, to); });
  return t.split(/\s+/).filter(w => w && !/^(od|iz)$/.test(w)).map(w => { if (!vadj(w)) { const h = V_SYN.find(([, re]) => re.test(w)); if (h && !K_OWN.has(h[0])) return h[0]; } return kcut(w); }).join(' ');
});
const sameItem = (a, b) => a.toLowerCase() === b.toLowerCase() || (!!skey(a) && skey(a) === skey(b) && aisleOf(a) === aisleOf(b));
/* da li namirnica iz zaliha pokriva sastojak: „krumpir“ = „krompir“, ali „kokosovo mlijeko“ nije „mlijeko“ */
const C_SKIP = /^(crven|zelen|zut|bijel|bel[aeiou]$|crn|domac|svjez|svez|dimljen|mlad|star|velik|mal[aeiou]$|manj|srednj|sitn|krupn|nasjec|nasec|narez|izrez|ribana?|nariban|naribat|mljeven|mleven|mlet|kuhan|pecen|przen|otopljen|omeksan|sobn|temperatur|hladn|topl|vruc|glatk|ostr|bijelo|slatk|kisel|kisl|ljut|cijel|pol|po$|kom|glavic|cen$|cen[ao]v|cesnj$|list|struk|vezic|kris|cas|solj|kas|zlic|vrecic|prstohvat|malo$|malc|ukus|zelj?i$|prema$|ili$|sa?$|z$|i$|in$|te$|oko$|par$|dodat|posip|podmaz|dekorac|ukras|fresh|large|small|chopped|sliced|ground|diced|finely|the$|and$|of$|cup|tsp|tbsp)/;
const C_PART = /^(pros|prs(a|i|ima)?$|file|batak|bata[ck]|zabata|kril|but$|buta$|mes(o|a)?$|kocka|kosti|odrez|snicl)/;
const C_LOOSE = /^(sok|dzem|sirup|umak|sos|caj|namaz)$/, C_PROD = /^(sok|dzem|sirup|umak|sos|caj|namaz|maslac|ulje|mlijeko|brasno|pire|krema)$/;
const C_MOD = [[/^kokosov/, 'kokos'], [/^cokoladn/, 'coko'], [/^bademov/, 'badem'], [/^soj(in|a)/, 'soja'], [/^zoben/, 'zob'], [/^rizin/, 'riza'], [/^kukuruzn/, 'kukuruz'], [/^heljdin/, 'heljda'], [/^krem$/, 'krem'], [/^kondenz/, 'kondenz'], [/^vanil/, 'vanil'], [/^prah/, 'prah'], [/^kikirik/, 'kikiriki']];
const C_EN = [[/^(chicken|pile|pilet|pilec)/, 'pile'], [/^potato/, 'krompir'], [/^egg(s|$)/, 'jaja'], [/^milk/, 'mlijeko'], [/^onion/, 'luk'], [/^garlic/, 'cesnjak'], [/^(zumanj|zumanc|rumenjak|bjelanj|bjelanc|belanj|belak|beljak)/, 'jaja'], [/^(puret|purec|curec|curet)/, 'puretina'], [/^(svinjsk|svinjet)/, 'svinjetina'], [/^(junec|govej|goved|junet)/, 'junetina'], [/^telec/, 'teletina']];
const cinfo = memo(n => {
  const raw = vf(n).replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\b(limunov|limonin)\w* (sok|kor\w*|lupin\w*)/g, 'limun').replace(/\b(sok|kor(a|e|ic\w*)|lupin\w*)( od)? (.{0,8} )?(?=limun|limon|limet)/g, '');
  const words = vcanon(raw.trim()).split(/\s+/).filter(Boolean), cut = words.findIndex((w, i) => i && /^(od|iz)$/.test(w)), stop = words.findIndex((w, i) => i && /^(za|u|v|na|bez)$/.test(w));
  const powder = words.includes('prahu'), mods = [], head = words.slice(0, cut > 0 ? cut : stop > 0 ? stop : words.length), tail = cut > 0 ? words.slice(cut + 1).filter(w => !C_SKIP.test(w)) : [];
  if (powder) mods.push('prah'); let core = head; if (head.length > 1 && head.some(w => /^(sos|umak|pire|pelat|juha|supa|corba)/.test(w))) mods.push('sos');
  if (cut > 0) { const p = head.find(w => C_PROD.test(w)); if (p) tail.slice(0, 1).forEach(w => mods.push((C_LOOSE.test(p) ? '~' : '') + kcut(w))); else core = head.concat(tail); }
  if (core.length > 1) core = core.filter(w => { const m = C_MOD.find(([re]) => re.test(w)); if (m && !(m[1] === 'kikiriki' && !core.some(x => /^(maslac|namaz)$/.test(x)))) { mods.push(m[1]); return false; } return true; });
  if (/\b(suh|suv|sus)[a-z]*/.test(raw) && core.some(w => /^(sljiv|smokv|kajsij|grozd|paradajz|gljiv|jabuk)/.test(w))) mods.push('suho');
  if (/(mljeven|mlet|dimljen|zacinsk)/.test(raw) && core.some(w => /^paprik/.test(w))) mods.push('zacin');
  const tok = w => { const e = C_EN.find(([re]) => re.test(w)); return kcut(e ? e[1] : w); };
  let t = core.filter(w => !C_SKIP.test(w)); const strong = t.filter(w => !C_PART.test(w)); if (strong.length) t = strong; if (!t.length) t = core;
  t = t.filter(w => w.length > 1).map(tok); if (/(mljeven|mleven|mlet|fasir)/.test(raw) && /(mes|fasir|junet|svinjet|telet)/.test(vcanon(raw))) t.push('mljevmeso');
  return {t, mods};
});
const tokEq = (a, b) => a === b || (Math.min(a.length, b.length) >= 5 && Math.abs(a.length - b.length) <= 3 && (a.startsWith(b) || b.startsWith(a)));
const covers = (have, need) => { const a = cinfo(have), b = cinfo(need); return b.mods.every(m => a.mods.includes(m)) && a.mods.every(m => b.mods.includes(m) || m[0] === '~') && b.t.some(x => a.t.some(y => tokEq(x, y))); };
function memo(f) { const m = new Map(); return k => { if (!m.has(k)) { if (m.size > 3000) m.clear(); m.set(k, f(k)); } return m.get(k); }; }
function voiceText(raw) { // brojevi i mjere riječima -> 2 l, 500 g
  const w = String(raw).toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)([a-zčćžšđ])/g, '$1 $2').replace(/[!?;:"„“”']|\.(?!\d)/g, ' ').replace(/,/g, ' , ').replace(/(^| )ni (več|vec|nič|nic)(?= )/g, '$1nema').split(/\s+/).filter(Boolean), out = [];
  w.forEach((x, i) => {
    const f = vf(x), u = V_UNIT.find(([re]) => re.test(f)), last = out[out.length - 1];
    if (u) { if (!/^[\d.]+$/.test(last || '')) out.push('1'); out.push(u[1]); return; }
    if (f === 'po' && last !== 'i' && !V_UNIT.some(([re]) => re.test(vf(w[i + 1] || '')))) return;
    out.push(V_NUM[f] !== undefined ? String(V_NUM[f]) : x);
  });
  for (let i = 1; i < out.length; i++) { // „dvadeset tri“ -> 23, „kilo i po“ -> 1.5 kg
    const n = k => /^\d+(\.\d+)?$/.test(out[k] || '') ? +out[k] : 0, a = n(i - 1), b = n(i);
    if (a >= 1000 && a % 1000 === 0 && b >= 1 && b < 1000 || a >= 100 && a % 100 === 0 && b >= 1 && b < 100 || a >= 20 && a < 100 && a % 10 === 0 && b >= 1 && b < 10) { out.splice(i - 1, 2, String(a + b)); i = Math.max(0, i - 2); continue; }
    if (out[i] === 'i' && n(i + 1) === .5) { const k = n(i - 1) ? i - 1 : UNITS[out[i - 1]] && n(i - 2) ? i - 2 : -1; if (k >= 0) { out[k] = String(n(k) + .5); out.splice(i, 2); i--; } }
  }
  return out.filter((x, i) => !(V_BOX.test(vf(x)) && out[i + 1] && !/^(za|,|i)$/.test(out[i + 1]) && !vtype(vf(out[i + 1])))); // „flaša vode“ -> „vode“
}
const voiceKnown = () => [...S.stock, ...S.shop].map(i => i.name).concat(Object.values(S.codes).map(c => c.n), Object.values(OFF_CAT));
const voiceKeysSet = () => new Set(voiceKnown().map(vkey).concat(V_SYN.map(x => vkey(x[0]))).filter(Boolean));
function voiceSplit(t, known) { // telefon često ne stavi zareze: „kafa šećer 2 l mlijeka“
  const isN = x => /^[\d.]+$/.test(x), parts = [];
  t.forEach(x => { if (!parts.length || (isN(x) && !parts[parts.length - 1].every(isN))) parts.push([x]); else parts[parts.length - 1].push(x); });
  for (let i = 1; i < parts.length; i++) if (isN(parts[i][0]) && (parts[i].length === 1 || (parts[i].length === 2 && UNITS[parts[i][1]])) && !isN(parts[i - 1][0])) { parts[i - 1] = parts[i].concat(parts[i - 1]); parts.splice(i--, 1); } // „mlijeko 2 l“
  const is = w => !(w.length === 1 && vadj(vf(w[0]))) && known.has(vkey(w.join(' ')));
  return parts.flatMap(p => {
    let h = 0; if (isN(p[0])) h = UNITS[p[1]] ? 2 : 1; const w = p.slice(h), seg = [];
    if (w.length < 2 || is(w) || w.some(x => /^(od|za|u|v|sa|s|z|bez|na|sok|umak|sos|supa|juha|čorba|pire|prah)$/.test(x))) return [p.join(' ')];
    for (let i = 0; i < w.length;) { let k = w.length; while (k > i && !is(w.slice(i, k))) k--; if (k === i) return [p.join(' ')]; seg.push(w.slice(i, k).join(' ')); i = k; }
    seg[0] = p.slice(0, h).concat(seg[0]).join(' '); return seg;
  });
}
function voiceParse(raw) { // -> [{cmd, items}], jedna rečenica može imati više naredbi
  const w = voiceText(raw), f = w.map(vf), all = f.join(' '), known = voiceKeysSet(), types = f.map(vtype);
  types.forEach((t, i) => { if (t && /^(ne|nemoj|nemojte|necu|necemo|nocem)$/.test(f[i - 1] || '')) types[i] = t === 'buy' ? 'dellist' : 'no'; }); // „ne treba mi hljeb“, „nemoj brisati“
  const ask = !types.some(Boolean) && (/(^| )(imam|imamo|ima|imas|imate) li( |$)|^(a|je|jel|dal|ali|jeli|da li) |kol(i?ko|k)( |$)|ostal/.test(all));
  const cl = [{type:'', keep:[], n:0}]; let c = cl[0];
  w.forEach((x, i) => {
    if (types[i]) { if (c.type && c.n) cl.push(c = {type:'', keep:[], n:0}); if (!c.type || types[i] === 'del') c.type = types[i]; c.keep.push(','); return; }
    const L = V_LIST.test(f[i]), H = V_HOME.test(f[i]);
    if (L || H) { if (L) c.list = true; else c.home = true; while (c.keep.length && V_PREP.test(vf(c.keep[c.keep.length - 1]))) c.keep.pop(); return; }
    c.keep.push(x); if (x !== ',' && !V_FILL.has(f[i]) && !V_PREP.test(f[i])) c.n++;
  });
  const out = [];
  cl.forEach(k => {
    const items = k.keep.join(' ').split(/ (?:i|te|pa|in|ter|ili|plus|a|ali) | ?, ?/).map(p => {
      const t = p.split(' ').filter(Boolean); while (t.length && (V_FILL.has(vf(t[0])) || V_PREP.test(vf(t[0])))) t.shift(); while (t.length && !(vf(t[t.length - 1]) === 'bar' && t.length > 1) && (V_FILL.has(vf(t[t.length - 1])) || V_PREP.test(vf(t[t.length - 1])))) t.pop(); return t;
    }).flatMap(t => voiceSplit(t, known)).filter(Boolean).map(parseLine).filter(p => p.name && !/^[\d.]+$/.test(p.name));
    const prev = out[out.length - 1];
    if (!items.length) { if (prev && prev.cmd === 'del' && (k.type === 'buy' || (k.type === 'add' && k.list))) prev.cmd = 'delbuy'; else if (!prev && k.type) out.push({cmd:k.type, items}); return; }
    if (k.type === 'no') return;
    let cmd = k.type === 'del' ? (k.list && !k.home ? 'dellist' : 'del') : k.type === 'add' ? (k.list || (!k.home && ui.tab === 'shop') ? 'buy' : 'add') : k.type;
    if (!cmd) cmd = ask ? 'ask' : k.list ? 'buy' : k.home ? 'add' : f.includes('imam') || f.includes('imamo') || items.some(p => known.has(vkey(p.name))) ? 'ask' : '';
    if (cmd) out.push({cmd, items});
  });
  return out;
}
const near = (a, b) => { // najviše jedno slovo razlike
  if (a === b) return true; if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
};
function voiceFind(name, pool) { // {sure:[...], maybe:[...]}
  const q = vstems(name); if (!q.length) { const l = pool.filter(i => vf(i.name) === vf(name)); return {sure:l, maybe:[]}; }
  const hit = eq => pool.filter(i => { const s = vstems(i.name); return q.every(x => s.some(y => eq(x, y))); });
  const a = hit((x, y) => x === y), full = a.filter(i => vstems(i.name).length === q.length);
  let maybe = a.length ? [] : hit(near);
  if (!a.length && !maybe.length && q.length > 1) { const n = i => { const s = vstems(i.name); return q.filter(x => x.length > 3 && s.some(y => near(x, y))).length; }, top = Math.max(0, ...pool.map(n)); if (top && top * 2 >= q.length) maybe = pool.filter(i => n(i) === top); } // „šek cheesecake“: bar pola riječi
  if (!a.length && !maybe.length) maybe = voiceLike(name, pool);
  return {sure:full.length ? full : a, maybe};
}
/* sličnost po zvuku za kucani i izdiktirani tekst: „kompir“, „šejk čizkejk“. Rezultat se samo nudi, ništa se ne briše bez potvrde. */
function voiceLike(name, pool) {
  const ph = x => vf(x).replace(/[^a-z ]/g, '').replace(/([a-z])\1/g, '$1').replace(/y/g, 'i').replace(/w/g, 'v'), words = x => String(x).toLowerCase().split(/[^a-zčćžšđ]+/).filter(w => w.length > 2);
  const sim = (a, b) => { let p = Array.from({length:b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return 1 - p[b.length] / Math.max(a.length, b.length, 1); };
  const q = words(name).map(ph).filter(w => w.length > 3); if (!q.length) return [];
  const r = pool.map(i => { const s = [...words(i.name), ...((S.prefs.say || {})[i.name.toLowerCase()] || []).flatMap(words)].flatMap(w => [w, ...saysOf(w)]).map(ph); return {i, v:q.reduce((t, w) => t + Math.max(0, ...s.map(x => sim(w, x))), 0) / q.length}; }).filter(x => x.v >= (q.length > 1 ? .62 : .7)).sort((x, y) => y.v - x.v);
  return r.filter(x => x.v > r[0].v - .12).slice(0, 3).map(x => x.i);
}
const V_NOM = 'Hljeb Kruh Hleb Mlijeko Mleko Jaja Jajca Sol So Šećer Cukar Sladkor Brašno Moka Muka Ulje Olje Ocat Sirće Kis Papar Biber Poper Šunka Slanina Krompir Krumpir Paradajz Rajčica Paradižnik Luk Čebula Češnjak Česen Mrkva Šargarepa Korenje Kupus Zelje Krastavac Kumara Tikvica Bučka Patlidžan Grah Pasulj Fižol Grašak Riža Pirinač Tjestenina Testenine Kafa Kava Čaj Voda Sok Pivo Vino Pavlaka Vrhnje Smetana Maslac Puter Maslo Kajmak Jogurt Skuta Piletina Puretina Junetina Teletina Svinjetina Kobasica Klobasa Salama Hrenovka Riba Tuna Sardine Kvasac Kvas Germa Med Džem Pekmez Čokolada Keks Limun Limona Naranča Narandža Jabuka Jabolko Kruška Hruška Banana Breskva Marelica Kajsija Šljiva Trešnja Višnja Jagoda Malina Grožđe Lubenica Orasi Orehi Bademi Kikiriki Gljive Špinat Špinača Blitva Salata Solata Peršun Celer Senf Gorčica Kečap Majoneza Ajvar Palenta Leća Sapun Milo Deterdžent Toaletni_papir Suhi_kvasac Crni_luk Bijeli_luk Mljeveno_meso Mleto_meso Mleveno_meso Sir Meso Paprika Bundeva Ananas Mango Kivi Avokado Smokva Datulja Borovnica Kupina Mandarina Grejp Šparoga Brokula Karfiol Cvjetača Prokulica Poriluk Kelj Rukola Cikla Repa Rotkvica Đumbir Origano Bosiljak Lovor Cimet Kurkuma Kari Vanilija Vegeta Bujon Kakao Prašak_za_pecivo Vanilin_šećer Šećer_u_prahu Soda_bikarbona Gustin Škrob Želatina Griz Zob Zobene_pahuljice Granola Kinoa Heljda Proso Bulgur Kuskus Makaroni Špageti Rezanci Mlinci Krekeri Čips Štapići Bombon Bombona Čokoladica Čokoladna_krema Sladoled Puding Napolitanka Kolač Torta Burek Pita Kifla Pecivo Tost Lepinja Somun Tortilja Losos Skuša Oslić Pastrmka Lignja Kozica Pršut Kulen Suđuk Pašteta Ćevapi Pljeskavica Mortadela Feta Mozzarella Parmezan Gauda Mileram Margarin Skyr Kefir Surutka Kokosovo_mlijeko Kokosovo_brašno Zobeno_mlijeko Sojino_mlijeko Bademovo_mlijeko Kiselo_mlijeko Kiselo_vrhnje Krem_sir Masline Kapari Kukuruz Slanutak Humus Hren Sirup Rakija Viski Šampanjac Radler Kola Šampon Deodorant Pasta_za_zube Omekšivač Izbjeljivač Papirni_ubrusi Maramice Pelene Vrećice Folija Svijeća Baterija Šibica Mast Lješnjaci Sjemenke Lan Susam Grožđice Suhe_šljive Žvake Slanac Ražnjići Rebra Krilca Batak Prsa File'.split(' ').map(x => x.replace(/_/g, ' '));
const cap = x => x[0].toUpperCase() + x.slice(1), V_PLUR = /^(gljive|sardine|testenine|masline|sjemenke|maramice|pelene|vrecice|zvake|zobene)$/;
const nomPick = (w, pool) => { // najbliži poznati naziv u nominativu
  const f = vf(w), k = skey(w), same = pool.filter(x => { const y = vf(x); return skey(x) === k && y.slice(0, 3) === f.slice(0, 3) && Math.abs(y.length - f.length) <= 3; });
  const pre = x => { const y = vf(x); let i = 0; while (i < y.length && y[i] === f[i]) i++; return i * 4 - Math.abs(y.length - f.length); }; return same.sort((a, b) => (vf(b) === f) - (vf(a) === f) || pre(b) - pre(a))[0];
};
function adjNom(w, noun) { // „suhog“ + „kvasac“ -> „suhi“
  const f = vf(w), n = vf(noun); const m = f.match(/(ega|oga|og|eg|ih|im|om|u|e|a)$/); if (!m || f.length < 4) return w;
  if (/^(u|e|a|om|im)$/.test(m[1]) && !vadj(f) && !/^(crven|bijel|bel|crn|zut|zelen|suh|kisel|kisl|slatk|ljut|svjez|svez|mlad|domac|mljeven|mlet|dimljen|pecen|kuhan|smrznut|zamrznut)/.test(f)) return w;
  const st = w.slice(0, w.length - m[1].length), soft = /(c|z|s|j|d)$/.test(vf(st)) && /[ćčžšđj]$/.test(st);
  if (V_PLUR.test(n)) return st + 'e'; if (/a$/.test(n)) return st + 'a'; if (/i$/.test(n)) return st + 'i'; if (/[oe]$/.test(n)) return st + (soft ? 'e' : 'o');
  return /(ov|ev|in)$/.test(st) && !/zelen|crven/.test(vf(st)) ? st : st + 'i';
}
function voiceName(n) { // „mlijeka“ -> „Mlijeko“, „suhog kvasca“ -> „Suhi kvasac“; tvoj izraz (npr. „krtola“) ostaje tvoj
  const mine = [...S.stock, ...S.shop].map(i => i.name).find(x => sameItem(x, n)); if (mine) return mine;
  const all = nomPick(n, voiceKnown().concat(V_NOM)); if (all) return all;
  const w = n.split(' '), p = w.findIndex((x, i) => i && /^(od|za|u|v|iz|s|sa|z|bez|na)$/.test(x)), head = p > 0 ? w.slice(0, p) : w, rest = p > 0 ? w.slice(p) : [];
  const last = head[head.length - 1], noun = nomPick(last, V_NOM.filter(x => !x.includes(' '))); if (!noun) return cap(n);
  return cap(head.slice(0, -1).map(x => adjNom(x, noun)).concat(noun.toLowerCase(), rest).join(' '));
}
const voiceSnap = () => { ui.vsnap = JSON.stringify({stock:S.stock, shop:S.shop}); };
const PACK = /^(kom|paket|kutija|tegla|flaša|konzerva|limenka|kesica)$/; // u zalihama se „1 paket“ i „1“ broje isto
const unit1 = u => !u || PACK.test(u) ? '' : u;
const voicePart = (it, p) => { const b = p && p.qty != null ? toBase(p, 1) : null; return b && it.q != null && unit1(b.u) === unit1(it.u) && b.q < it.q - 1e-6 ? b : null; }; // skida se samo dio
const voiceOdd = (it, p) => { const b = p && p.qty != null ? toBase(p, 1) : null; return !!b && (it.q == null || unit1(b.u) !== unit1(it.u)); }; // ne zna se koliko ostaje
const voiceOdd1 = x => { if (!x.ask || x.list || x.ask.length !== 1) return null; const it = S.stock.find(i => i.id === x.ask[0]); return it && voiceOdd(it, x.p) ? it : null; };
function voiceAmount(raw, it) { // „ostalo je pola kile“, „300 g“, „3“ -> količina
  const w = voiceText(raw).filter(x => !V_FILL.has(vf(x)) && !/^(ostal|preostal|otprilike|ima$|jos$)/.test(vf(x)) && !(it && vkey(x) && vstems(it.name).includes(vkey(x))));
  const p = w.length && w.length < 3 ? parseLine(w.join(' ') + ' x') : null; if (!p || p.qty == null || p.name !== 'x') return null;
  const b = toBase(p, 1); return p.unit || !it || it.q == null ? b : {q:b.q, u:it.u};
}
function voiceLeft(k, b) {
  const l = ui.vout || [], x = l[k], it = x && voiceOdd1(x); if (!it) return; if (!(b.q > 0)) { voiceYes(k, it.id); return; }
  if (!ui.vsnap) voiceSnap(); it.q = b.q; it.u = b.u; let t = `✓ ${it.name}: ostalo ${stockQty(it)}`;
  if (x.buyToo) { addToShop([{p:{...x.p, name:it.name}, f:1}], ''); t += ', dodano na listu za kupovinu'; } save(); l[k] = {t, undo:true};
}
function voiceTake(it, p) {
  const b = voicePart(it, p); if (b) { it.q = Math.round((it.q - b.q) * 1000) / 1000; save(); return {t:`✓ ${it.name}: ostalo ${stockQty(it)}`, undo:true}; }
  const was = [stockQty(it), it.name].filter(Boolean).join(' '); S.stock = S.stock.filter(x => x.id !== it.id); save(); return {t:`✓ Izbrisano iz zaliha: ${was}`, undo:true, buy:it.name};
}
function voiceDo(raw, cmds = voiceParse(raw)) {
  const out = []; if (!cmds.length || !cmds.some(c => c.items.length)) return [{t:cmds.length ? 'Nisam čuo na koju namirnicu misliš.' : `Ne razumijem „${raw}“.`, help:true}];
  voiceSnap(); const before = ui.vsnap;
  cmds.forEach(({cmd, items}) => items.forEach(p => {
    const b = p.qty != null ? toBase(p, 1) : null, n = voiceName(p.name);
    const buy = nm => { addToShop([{p:{...p, name:nm}, f:1}], ''); out.push({t:`🛒 Na listi za kupovinu: ${shopText({name:nm, qty:b ? b.q : null, unit:b ? b.u : ''})}`, nm, cmd, p}); };
    if (cmd === 'del' || cmd === 'delbuy' || cmd === 'dellist') { // ništa se ne briše dok ne potvrdiš
      const list = cmd === 'dellist', {sure, maybe} = voiceFind(p.name, list ? S.shop.filter(i => !i.done).concat(S.shop.filter(i => i.done)) : S.stock), l = sure.length ? sure : maybe;
      if (l.length) out.push({ask:l.slice(0, 6).map(i => i.id), p, list, buyToo:cmd === 'delbuy', said:p.name}); else if (cmd === 'delbuy') buy(n);
      else out.push({t:list ? `Na listi nema „${p.name}“.` : `Nemaš „${p.name}“ u zalihama.`, buy:list ? '' : n});
    } else if (cmd === 'ask') {
      const {sure, maybe} = voiceFind(p.name, S.stock), l = sure.length ? sure : maybe;
      out.push(l.length ? {t:'Imaš: ' + l.map(i => [i.name, stockQty(i)].filter(Boolean).join(', ')).join('; ')} : {t:`Nemaš „${p.name}“ u zalihama.`, buy:n, nm:n, cmd, p});
    } else if (cmd === 'buy') buy(n);
    else {
      const a = aisleOf(n); stockAdd(n, b ? b.q : null, b ? b.u : '', SHELF[a] ? addDays(SHELF[a]) : '', a); let x = '';
      if (cmd === 'got') { const l = voiceFind(n, S.shop).sure; if (l.length === 1) { S.shop = S.shop.filter(i => i !== l[0]); x = ', skinuto s liste'; } }
      save(); out.push({t:`✓ U zalihama: ${shopText({name:n, qty:b ? b.q : null, unit:b ? b.u : ''})}${x}`, nm:n, cmd, p});
    }
  }));
  if (JSON.stringify({stock:S.stock, shop:S.shop}) !== before) out[0].undo = true; else ui.vsnap = null;
  return out;
}
function voiceYes(k, id) { // potvrđeno brisanje
  const l = ui.vout || [], x = l[k]; if (!x || !x.ask) return; const it = (x.list ? S.shop : S.stock).find(i => i.id === id); if (!ui.vsnap) voiceSnap();
  if (it && x.heard) voiceLearn(it.name, x.heard);
  if (!it) l[k] = {t:'To je već izbrisano.'};
  else if (x.list) { S.shop = S.shop.filter(i => i !== it); save(); l[k] = {t:`✓ Izbrisano s liste: ${shopText(it)}`, undo:true}; }
  else { l[k] = voiceTake(it, x.p); if (x.buyToo) { addToShop([{p:{...x.p, name:it.name}, f:1}], ''); l[k].t += ', dodano na listu za kupovinu'; l[k].buy = ''; } }
}
const voiceAll = () => (ui.vout || []).forEach((x, k) => { if (x.ask && x.ask.length === 1 && !voiceOdd1(x)) voiceYes(k, x.ask[0]); });
function voiceUndo() { if (!ui.vsnap) return false; const o = JSON.parse(ui.vsnap); S.stock = o.stock; S.shop = o.shop; ui.vsnap = null; save(); render(); voiceOut([{t:'Vraćeno kako je bilo.'}]); return true; }
function voiceRun(raw) {
  const t = vf(raw).replace(/[^a-z ]/g, '').trim(), wait = (ui.vout || []).some(x => x.ask); // odgovor na „Izbrisati?“ može i glasom
  if (wait && /^(da|ja|jes|jeste|moze|potvrdi|potvrdujem|potrdi|naravno|seveda|tako je|ok|okej|u redu|v redu|vazi|izbrisi|obrisi|brisi|da izbrisi|da obrisi|yes)$/.test(t)) { if (ui.vout.some(x => x.ask && x.ask.length === 1)) voiceAll(); render(); voiceOut(ui.vout); return; }
  if (wait && /^(ne|nemoj|nikako|odustani|odustajem|pusti|ostavi|stop|prekini|preklici|ne treba|no)$/.test(t)) { voiceOut([{t:'U redu, ništa nije izbrisano.'}]); return; }
  const odd = (ui.vout || []).findIndex(x => voiceOdd1(x));
  if (odd >= 0) {
    const it = voiceOdd1(ui.vout[odd]), b = voiceAmount(raw, it);
    if (b) { voiceLeft(odd, b); render(); voiceOut(ui.vout); return; }
    if (/^(sve|svega|vse|nista|nic|nula|sve je potroseno|sve sam potrosio|sve sam potrosila|nije ostalo nista|nista nije ostalo|nema vise|nema vise nista)$/.test(t)) { voiceYes(odd, it.id); render(); voiceOut(ui.vout); return; }
    if (/^(ne znam|neznam|ne vem)$/.test(t)) { voiceOut([{t:'U redu, ostaje kako jest.'}]); return; }
  }
  if (/^(vrati|vrati to|vrati nazad|ponisti|razveljavi|nazaj)$/.test(t) && voiceUndo()) return;
  ui.sq = ''; const l = voiceAsk(raw) || voiceDo(raw); render(); voiceOut(l);
}
const V_Q = /(^| )(sta|sto|kaj|ca|koj[aeiu]|kater\w*|mogu|mozemo|lahko|lako|predlozi|predlog|prijedlog|ideja|ideju)( |$)/;
const V_COOK = /^(skuha|skuhati|skuhat|skuham|skuhamo|kuha|kuhati|kuhat|kuham|kuhamo|napravi|napraviti|napravit|napravim|napravimo|naredi|narediti|naredit|naredim|naredimo|pripremi|pripremiti|pripremim|pripravi|pripraviti|pripravim|spremiti|spremim|spremimo|zgotov\w*|ispe[ck]\w*|spe[ck](i|em|emo|ti)|jesti|jest|jedem|jedemo|jedel|rucak|rucku|rucka|vecer\w*|kosil\w*|doruc\w*|zajtrk\w*)$/;
const V_RWORD = /^(recept\w*|jel(o|a|u)|obrok\w*|nadi|naci|nac|nadem|trazi|traziti|trazim|pokazi|otvori|pronadi|najdi|poisci|isci|prikazi|daj|predlozi|predlog|prijedlog|ideja|ideju|nesto|nekaj|neko|neki|nek|sta|sto|kaj|ca|koj[aeiu]|kater\w*|mogu|mozemo|bih|bi|lahko|lako|ako|ovoga|ovog|toga|tega|onoga|zaliha\w*|frizider\w*|sastojk\w*|sestavin\w*|treba|ima(m|mo|ju|s)?|sadrz\w*|trenutno|recite|reci|napravljen\w*|brz\w*)$/;
function voiceKind(raw) {
  const t = vf(raw).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(), w = t.split(' ');
  if (/(^| )(istic|istek|potec|pretec|pretek|rok(a|u|om)?( |$)|pokvariti|pokvarit)/.test(t) && /(^| )(sta|sto|kaj|ca|koj[aeiu]|kater\w*|ima li|kad|kada|kdaj|pokazi)( |$)/.test(t)) return 'exp';
  if (w.some(x => /^recept/.test(x))) return 'rec';
  return w.some(x => V_COOK.test(x)) && V_Q.test(t) ? 'cook' : '';
}
function voiceAsk(raw) { // „šta mogu skuhati“, „nađi recept s piletinom“, „šta ističe“
  const kind = voiceKind(raw), t = vf(raw); if (!kind) return null;
  if (kind === 'exp') {
    const n = /(istek|potek|pretek)(lo|la|li|le|ao|el)/.test(t) ? -1 : /danas|danes/.test(t) ? 0 : /sutra|jutri/.test(t) ? 1 : /mjesec|mesec/.test(t) ? 30 : 7, l = expiring(n), day = d => d < 0 ? 'isteklo' : d === 0 ? 'danas' : d === 1 ? 'sutra' : `za ${d} dana`;
    return l.length ? [{t:l.map(i => `${foodEmoji(i)} ${i.name}: ${day(daysLeft(i.exp))}`).join('\n'), cook:'🍳 Šta skuhati od toga?'}] : [{t:n < 0 ? 'Ništa nije isteklo.' : n === 0 ? 'Danas ništa ne ističe.' : n === 1 ? 'Do sutra ništa ne ističe.' : `U narednih ${n} dana ništa ne ističe.`}];
  }
  const words = voiceText(raw).filter(x => x === ',' || !(V_RWORD.test(vf(x)) || V_COOK.test(vf(x)) || V_HOME.test(vf(x)))), known = voiceKeysSet();
  const q = words.join(' ').split(/ (?:i|te|pa|in|ter|ili|plus) | ?, ?/).map(p => { const x = p.split(' ').filter(Boolean); while (x.length && (V_FILL.has(vf(x[0])) || V_PREP.test(vf(x[0])) || /^(sa|s|z|za|od)$/.test(vf(x[0])))) x.shift(); while (x.length && V_FILL.has(vf(x[x.length - 1]))) x.pop(); return x; }).flatMap(x => x.length ? voiceSplit(x, known) : []).map(x => parseLine(x).name).filter(x => x && !/^[\d.]+$/.test(x));
  if (!q.length) {
    const res = cookResults().slice(0, 5); if (!res.length) return [{t:S.recipes.length ? 'Nijedan od tvojih recepata ne koristi ono što imaš.' : 'Još nemaš svojih recepata.', cook:'🍳 Prijedlozi iz „Otkrij“'}];
    return [{t:'Od onoga što imaš:', recs:res.map(x => ({r:x.r, s:`Imaš ${x.ok} od ${x.total} sastojaka${x.exp ? ', troši ono što ističe' : ''}`})), cook:'Vidi sve prijedloge'}];
  }
  const has = (r, x) => { const k = skey(x), tt = skey(r.title); if (k && ((' ' + tt + ' ').includes(' ' + k + ' ') || (k.length >= 5 && tt.includes(k)))) return 2; return lines(r).filter(y => !isHead(y)).some(y => covers(parseLine(y).name, x) || covers(x, parseLine(y).name)) ? 1 : 0; };
  const hit = S.recipes.map(r => ({r, p:q.map(x => has(r, x))})).map(x => ({...x, n:x.p.filter(Boolean).length, s:x.p.reduce((a, b) => a + b, 0)})), full = hit.filter(x => x.n === q.length).sort((a, b) => b.s - a.s), part = q.length > 1 && !full.length ? hit.filter(x => x.n).sort((a, b) => b.n - a.n || b.s - a.s) : [];
  const nm = q.map(x => { const y = voiceName(x).toLowerCase(); return y === x.toLowerCase() && /[^aeiou]u$/.test(y) ? y.slice(0, -1) + 'a' : y; }), l = full.length ? full : part, d = {disc:nm[0]};
  return [l.length ? {t:full.length ? `Tvoji recepti (${nm.join(', ')}):` : 'Nema recepta sa svim tim, ali ima s dijelom:', recs:l.slice(0, 6).map(x => ({r:x.r, s:x.r.time ? x.r.time + (/^\d+$/.test(x.r.time) ? ' min' : '') : ''})), ...d} : {t:`Među tvojim receptima nema: ${nm.join(', ')}.`, ...d}];
}
const V_HELP = ['Izbriši mlijeko', 'Potrošio sam 2 jaja', 'Dodaj litar mlijeka u zalihe', 'Treba mi hljeb i sir', 'Šta mogu skuhati?', 'Nađi recept s piletinom', 'Šta ističe ove sedmice?'];
function voiceOut(l) {
  const box = $('#vres'); if (!box) { toast(l[0].t); return; }
  ui.vout = l; const one = l.filter(x => x.ask && x.ask.length === 1 && !voiceOdd1(x)).length;
  const oddH = (x, k, it) => `<p>${esc(it.name)}: koliko je ostalo?</p><p class="muted vh2">Potrošeno ${esc(stockQty({q:toBase(x.p, 1).q, u:toBase(x.p, 1).u}))}, a u zalihama ${it.q == null ? 'nema upisane količine' : 'piše ' + esc(stockQty(it))}.</p>
    <form class="row field vleft" data-k="${k}"><input aria-label="Koliko je ostalo" placeholder="npr. 300 g ili 3" autocomplete="off" enterkeyhint="go"><button class="btn addb">OK</button></form><button class="btn s" data-a="vyes" data-k="${k}" data-id="${it.id}">Ništa, izbriši iz zaliha</button><button class="link" data-a="vno" data-k="${k}">Ne znam, ostavi</button>`;
  const ask = (x, k) => voiceOdd1(x) ? oddH(x, k, voiceOdd1(x)) : `<p>${x.guess ? 'Nisam siguran. Je li ovo?' : x.ask.length > 1 ? `Na koje misliš („${esc(x.said)}“)?` : x.list ? 'Izbrisati s liste?' : 'Izbrisati iz zaliha?'}</p>` + x.ask.map(id => {
    const i = (x.list ? S.shop : S.stock).find(y => y.id === id); if (!i) return ''; const b = x.list ? null : voicePart(i, x.p), left = b ? stockQty({...i, q:i.q - b.q}) : '';
    return `<div class="vask"><span class="e" aria-hidden="true">${foodEmoji(i)}</span><span class="sp"><b>${esc(i.name)}</b><small>${esc(b ? `skini ${stockQty({...i, q:b.q})}, ostaje ${left}` : x.list ? shopText(i) : stockQty(i) || 'bez količine')}</small></span>${x.any ? `<button class="vb2" data-a="valt" data-k="${k}" data-n="${esc(i.name)}" aria-label="${esc(i.name)}: dodaj na listu za kupovinu">🛒</button>` : ''}<button data-a="${!x.list && voiceOdd(i, x.p) ? 'vleft' : 'vyes'}" data-k="${k}" data-id="${id}">${b || (!x.list && voiceOdd(i, x.p)) ? 'Skini' : 'Izbriši'}</button></div>`;
  }).join('') + (x.heard && !x.list ? `<select class="vpick" data-k="${k}" aria-label="Izaberi drugi artikal"><option value="">Nije to? Izaberi pravi…</option>${S.stock.filter(i => !x.ask.includes(i.id)).sort((a, b) => a.name.localeCompare(b.name, 'bs')).map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('')}</select><p class="muted vh2">Kad potvrdiš, zapamtit ću kako to izgovaraš.</p>` : '') + `<button class="link" data-a="vno" data-k="${k}">Ne, ostavi</button>`;
  box.innerHTML = l.map((x, k) => `<div class="vr">${x.ask ? ask(x, k) : `<p>${esc(x.t).replace(/\n/g, '<br>')}</p>`}${x.alt ? `<p class="muted vh2">Možda misliš:</p>${x.alt.map(n => `<button class="vask vrec" data-a="valt" data-k="${k}" data-n="${esc(n)}"><span class="e" aria-hidden="true">${foodEmoji({name:n})}</span><span class="sp"><b>${esc(n)}</b></span><span aria-hidden="true">›</span></button>`).join('')}` : ''}${(x.recs || []).map(y => `<button class="vask vrec" data-a="ropen" data-id="${y.r.id}"><span class="sp"><b>${esc(y.r.title)}</b>${y.s ? `<small>${esc(y.s)}</small>` : ''}</span><span aria-hidden="true">›</span></button>`).join('')}${x.cook ? `<button class="btn s" data-a="vcook">${esc(x.cook)}</button>` : ''}${x.disc ? `<button class="btn s" data-a="vdisc" data-n="${esc(x.disc)}">🔍 Traži „${esc(x.disc)}“ u Otkrij</button>` : ''}${x.buy ? `<button class="btn s" data-a="vlist" data-n="${esc(x.buy)}">🛒 Dodaj na listu: ${esc(x.buy)}</button>` : ''}</div>`).join('') + (one > 1 ? `<button class="btn" data-a="vall">Potvrdi sve (${one})</button>` : '')
    + (l.some(x => x.undo) ? '<button class="btn s" data-a="vundo">↩︎ Vrati</button>' : '') + (l.some(x => x.help) ? voiceHelp() : '');
}
const voiceHelp = () => `<p class="muted vh">Reci na primjer:<br>${V_HELP.map(x => '„' + x + '“').join('<br>')}</p><p class="muted" style="font-size:12px;margin-bottom:8px">Prepoznavanje govora: NVIDIA FastConformer hr (CC BY 4.0), prilagođeno za preglednik.</p>`;
let vrec = null, vtm = 0;
const noVoice = n => { try { if (n === undefined) return +localStorage.getItem('novoice') || 0; localStorage.setItem('novoice', n); } catch {} return 0; }; // koliko puta slušanje nije proradilo
function voiceStop() { micStop(); ASR.my = null; clearTimeout(ASR.tm); if (ASR.w && !ASR.busy) ASR.tm = setTimeout(asrFree, 120000); clearTimeout(vtm); clearTimeout(vauto); vauto = 0; const x = vrec; vrec = null; if (x) { try { x.abort(); } catch {} } const m = $('#vmic'); if (m) m.classList.remove('on'); }
const vmsg = t => { if ($('#vmsg')) $('#vmsg').textContent = t; };
/* iPhone, aplikacija s početnog ekrana: Appleovo prepoznavanje tamo ne radi, pa glas snimimo sami i prepoznamo na telefonu (asr.js) */
const iosApp = () => navigator.standalone === true;
const voiceSR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const asrFlag = v => { try { if (v === undefined) return localStorage.getItem('asr') || ''; localStorage.setItem('asr', v); } catch {} return ''; }; // '' nema modela, '1' spreman, 'x' pao pri učitavanju
const ownMic = () => asrFlag() === '1' || !voiceSR() || iosApp() || noVoice() >= 2;
const ASR = {w:null, ready:false, busy:false, n:0, size:131255950, seq:0, wait:new Map(), tm:0};
function asrSend(type, pcm, words, items) {
  clearTimeout(ASR.tm);
  if (!ASR.w) {
    ASR.w = new Worker('asr.js'); const all = m => { ASR.wait.forEach(p => p[1](new Error(m))); ASR.wait.clear(); };
    ASR.w.onerror = e => { all(e.message || 'worker'); asrFree(); };
    ASR.w.onmessage = ({data:d}) => {
      if (d.type === 'progress') { ASR.n = d.n; ASR.size = d.size; asrBar(); return; }
      if (d.type === 'init') { asrFlag('x'); vmsg('Pripremam…'); return; } // ako telefon ovdje ostane bez memorije, znaćemo sljedeći put
      const p = ASR.wait.get(d.id); ASR.wait.delete(d.id); if (d.type !== 'error') { ASR.ready = true; asrFlag('1'); }
      if (p) d.type === 'error' ? p[1](new Error(d.msg)) : p[0](d);
    };
  }
  const id = ++ASR.seq; return new Promise((ok, no) => { ASR.wait.set(id, [ok, no]); ASR.w.postMessage({id, type, pcm, words, items}, pcm ? [pcm.buffer] : []); });
}
function asrFree() { if (ASR.w) ASR.w.terminate(); ASR.w = null; ASR.ready = false; ASR.busy = false; }
function asrBar() { const b = $('#vbar'); if (!b) return; const p = Math.min(100, Math.round(ASR.n / ASR.size * 100)); b.hidden = false; b.firstElementChild.style.width = p + '%'; vmsg(`Preuzimam… ${p}% (${Math.round(ASR.n / 1e6)} od ${Math.round(ASR.size / 1e6)} MB). Ne zatvaraj aplikaciju.`); }
async function asrGet() { // jednom preuzmi model
  if (ASR.busy) return; ASR.busy = true; const g = $('#vget'); if (g) g.hidden = true; ASR.n = 0; asrBar(); let lock = null;
  try { lock = navigator.wakeLock ? await navigator.wakeLock.request('screen').catch(() => null) : null; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); await asrSend('load'); vmsg('Spremno! Dodirni crveni mikrofon i govori.'); toast('Glasovne naredbe su spremne'); const m = $('#vmic'); if (m) m.hidden = false; }
  catch (e) { asrFree(); vmsg(!navigator.onLine ? 'Nema interneta. Preuzimanje će nastaviti gdje je stalo.' : (/^(motor|model)/.test(e.message) ? 'Preuzeto je, ali se nije učitalo.' : 'Preuzimanje nije uspjelo, nastavit će gdje je stalo.') + ' (' + e.message + ')'); const g = $('#vget'); if (g) g.hidden = false; console.warn('asr', e); }
  ASR.busy = false; if (lock) lock.release().catch(() => {}); const b = $('#vbar'); if (b) b.hidden = true;
}
const V_EN = new Map(`cheesecake=čizkejk|čiskejk|čizkek|čiskek;cheese=čiz|čis;cake=kejk|kek;cakes=kejks;shake=šejk|šek|šeik;milkshake=milkšejk;milk=milk;cream=krim;creamy=krimi;ice=ajs;peanut=pinat|pinut;peanuts=pinats;butter=bater|bader|buter;jelly=dželi;cottage=kotidž|kotič|katidž;protein=protein|protin|proutin;whey=vej;bar=bar;bars=bars;corn=korn;cornflakes=kornflejks;flakes=flejks;ketchup=kečap|kečup;maple=mejpl|mejpol;syrup=sirap|sirup;smoothie=smuti|smudi|smufi;brownie=brauni;brownies=braunis;chicken=čiken|čikn;nuggets=nagets|nagits;nugget=naget;barbecue=barbikju|barbekju;bbq=bibikju;sauce=sos|sas;energy=enerdži;drink=drink|drenk;drinks=drinks;juice=džus;orange=orindž|orandž;apple=epl|apl|epol;pie=paj;pancake=penkejk|pankejk;pancakes=penkejks|pankejks;waffle=vafl|vofl;waffles=vafls|vofls;muffin=mafin;muffins=mafins;cupcake=kapkejk;cupcakes=kapkejks;cookie=kuki;cookies=kukis;donut=donat|dounat;donuts=donats|dounats;bagel=bejgl;toast=toust|tost;bread=bred;burger=burger|borger|berger;cheeseburger=čizburger|čizborger;hamburger=hamburger|hemburger;hot=hot;dog=dog;chips=čips;crisps=krisps;popcorn=popkorn|papkorn;snack=snek;snacks=sneks;candy=kendi;chocolate=čoklet|čokolat;dark=dark;white=vajt;black=blek;red=red;green=grin;blueberry=bluberi;blueberries=bluberis;strawberry=stroberi;strawberries=stroberis;raspberry=razberi;blackberry=blekberi;cranberry=krenberi;berry=beri;berries=beris;cherry=čeri;peach=pič;pear=per;lemon=lemon;lime=lajm;lemonade=lemonejd;grape=grejp;grapefruit=grejpfrut;pineapple=pajnepl;mango=mango;passion=pešn;fruit=frut;coconut=kokonat|koukonat;almond=almond|amond;almonds=almonds|amonds;cashew=kešu;walnut=volnat;hazelnut=hejzlnat;pistachio=pistačio|pistešio;macadamia=makadamia;nuts=nats;oat=out;oats=outs;oatmeal=outmil;granola=granola|grenola;muesli=musli;rice=rajs;noodles=nudls;pasta=pasta;beans=bins;baked=bejkt;sweet=svit;sour=sauer|saur;potato=potejto;potatoes=potejtos;fries=frajz|frajs;wedges=vedžis;onion=onjon;onions=onjons;rings=rings;garlic=garlik;ginger=džindžer;pepper=peper;salt=solt;sugar=šugar;brown=braun;honey=hani;mustard=mastard;mayo=majo;ranch=renč;dip=dip;dressing=dresing;chili=čili;curry=kari;hummus=humus;avocado=avokado;tuna=tuna;salmon=salmon|semon;shrimp=šrimp;fish=fiš;sticks=stiks;beef=bif;steak=stejk;bacon=bejkon;ham=hem;turkey=turki;sandwich=sendvič;wrap=rep|vrap;wraps=reps|vraps;tortilla=tortilja;taco=tako;tacos=takos;nachos=načos;pizza=pica;mozzarella=mocarela;cheddar=čedar;parmesan=parmezan;feta=feta;halloumi=halumi;greek=grik;yogurt=jogurt;yoghurt=jogurt;skyr=skir;kefir=kefir;pudding=puding;caramel=karamel;salted=soltid;vanilla=vanila;cinnamon=sinamon;rolls=rols;roll=rol;marshmallow=maršmelou|maršmelo;marshmallows=maršmelous|maršmelos;nutella=nutela;snickers=snikers;mars=mars;twix=tviks;bounty=baunti;kitkat=kitket|kitkat;oreo=oreo;pringles=pringls;lays=lejs;doritos=doritos;monster=monster;bull=bul;coca=koka;cola=kola;pepsi=pepsi;sprite=sprajt;fanta=fanta;schweppes=šveps;iced=ajst;ice-tea=ajsti;tea=ti;coffee=kofi;latte=late;cappuccino=kapučino;espresso=espreso;matcha=mača;chai=čaj;water=voter;soda=soda;tonic=tonik;beer=bir;cider=sajder;gin=džin;rum=ram|rum;whiskey=viski;whisky=viski;baileys=bejlis;light=lajt;zero=ziro|zero;free=fri;vegan=vegan|vigan;bio=bio;fresh=freš;frozen=frouzn;spread=spred;powder=pauder;mix=miks;bowl=boul;salad=salad;caesar=cezar|sizar;coleslaw=kolslou|kolslo;dough=dou;baking=bejking;soup=sup;stew=stju;pulled=puld;pork=pork;ribs=ribs;wings=vings;tenders=tenders;crispy=krispi;spicy=spajsi;crunchy=kranči;smoked=smoukt;lasagna=lazanja;carbonara=karbonara;bolognese=bolonjeze;risotto=rižoto;tiramisu=tiramisu;croissant=kroasan;baguette=baget;brie=bri;camembert=kamamber;gouda=gauda;fitness=fitnes;creatine=kreatin;collagen=kolagen;chia=čia;quinoa=kinoa|kvinoja;tofu=tofu;seitan=sejtan;soy=soj;sriracha=srirača;teriyaki=terijaki;wasabi=vasabi;sushi=suši;ramen=ramen;pesto=pesto;fairy=feri;persil=persil;ariel=ariel;domestos=domestos;cif=cif;swiffer=svifer;vanish=veniš;spray=sprej;airfryer=erfrajer;overnight=overnajt;san=san;sebastian=sebastijan;banana=banana;carrot=kerot;lava=lava;mac=mek;happy=hepi;big=big;delete=dilit|delit;remove=rimuv`.split(';').map(x => { const [k, v] = x.split('='); return [k, v.split('|')]; }));
const V_CMD = 'izbriši izbrisati zbriši pobriši briši obriši makni ukloni skini izbaci baci potrošio potrošila potrošili porabil porabila pojeo pojela popio popila nestalo zmanjkalo pokvarilo dodaj stavi ubaci upiši treba trebam rabim kupi kupio kupila kupili fali uzmi zalihe zaliha zalihama zaloge frižidera frižider hladnjaka listu liste lista kupovinu kupovine recept recepte nađi pokaži skuhati skuham kuhati napraviti ističe istekao litar litra litre litara kilo kila kilogram gram grama deka komad komada paket flaša flašu'.split(' ');
const V_ENP = 'ice cream,cream cheese,cottage cheese,peanut butter,protein bar,protein shake,protein powder,protein pudding,whey protein,energy drink,maple syrup,chicken nuggets,chicken wings,barbecue sauce,corn flakes,hot dog,sweet chili,sour cream,ice tea,iced coffee,red bull,coca cola,salted caramel,cinnamon rolls,greek yogurt,almond milk,oat milk,coconut milk,dark chocolate,soy sauce,garlic bread,onion rings,apple pie,banana bread,brown sugar,baking powder,pulled pork,fish sticks,hot sauce,cheddar cheese,cheese burger,caesar salad,fruit salad,chocolate cake,carrot cake,lava cake,mac cheese,almond butter,orange juice,apple juice'.split(',');
function enSay(w) { // pravila za engleske riječi kojih nema u rječniku
  return [w.replace(/tion$/, 'šn').replace(/([bcdfgklmnprstvz])le$/, '$1l').replace(/a([bcdfgklmnprstvz])e(s?)$/, 'ej$1$2').replace(/i([bcdfgklmnprstvz])e(s?)$/, 'aj$1$2').replace(/o([bcdfgklmnprstvz])e(s?)$/, 'ou$1$2').replace(/igh/g, 'aj').replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/ai|ay|ey/g, 'ej').replace(/ow|ou/g, 'au').replace(/sh/g, 'š').replace(/ch/g, 'č').replace(/ck/g, 'k').replace(/ph/g, 'f').replace(/th/g, 't').replace(/qu/g, 'kv').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/j/g, 'dž').replace(/x/g, 'ks').replace(/w/g, 'v').replace(/y/g, 'i').replace(/q/g, 'k').replace(/([a-zčšž])\1/g, '$1').replace(/([^aeiou])e$/, '$1')];
}
const near2 = (a, b) => { if (Math.abs(a.length - b.length) > 2) return false; let p = Array.from({length:b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length] <= 2; };
const saysOf = memo(w => { // kako zvuči riječ iz naziva, i kad je napisana s greškom („cheescake“)
  const e = V_EN.get(w) || (w.length > 5 && V_EN.get([...V_EN.keys()].find(k => k.length > 5 && near(k, w)) || (w.length > 7 && [...V_EN.keys()].find(k => k.length > 7 && near2(k, w))) || '')), hr = /^[a-pr-vzčćžšđ]+$/.test(w);
  const st = hr && !e && w.length > 4 && /[aeiou]$/.test(w) ? 'aeiou'.split('').map(x => w.slice(0, -1) + x) : [];
  return [...new Set([...(e || []), w, ...st, ...(!e && (!hr || /(sh|ch|ck|ee|oo|ph|th|ea|ou|ow|ake|ce$|([bcdfgklmnprstvz])\2)/.test(w)) ? enSay(w) : [])])].filter(x => x.length > 2);
});
const mineSay = () => Object.entries(S.prefs.say || {}); // kako ti izgovaraš artikle
const voiceMine = () => { // sve što si ikad imao ostaje zapamćeno i kad se potroši
  const old = Array.isArray(S.prefs.known) ? S.prefs.known : [], m = new Map(old.map(n => [n.toLowerCase(), n])); let more = false;
  [...S.stock, ...S.shop].forEach(({name}) => { const k = name.toLowerCase(); if (!m.has(k)) { m.set(k, name); more = true; } }); if (more) { S.prefs.known = [...m.values()].slice(-250); save(); } return S.prefs.known || old;
};
function voiceLearn(name, heard) { // nakon tvoje potvrde: ono što je model čuo postaje još jedan izgovor tog artikla
  const h = String(heard || '').toLowerCase().replace(/[^a-zčćžšđ ]/g, ' ').replace(/\s+/g, ' ').trim(), n = name.toLowerCase(), c = h.replace(/ /g, '').length; if (c < 4 || c > n.length * 2 + 4 || c < n.length * .4) return false;
  const all = S.prefs.say = S.prefs.say || {}, l = (all[n] || []).filter(x => x !== h); all[n] = [...l, h].slice(-6); const k = Object.keys(all); if (k.length > 120) delete all[k[0]]; save(); return true;
}
function voiceItems() { // artikli za poređenje po zvuku
  const own = S.prefs.say || {}, out = [], seen = new Set();
  [...voiceMine().map(name => ({name})), ...S.stock, ...S.shop].forEach(({name}) => { const k = name.toLowerCase(); if (seen.has(k)) return; seen.add(k); const l = k.split(/[^a-zčćžšđ]+/).filter(w => w.length > 2); if (!l.length) return;
    (own[k] || []).forEach(say => out.push({k, say, off:0})); l.slice(0, 3).reduce((a, w) => a.flatMap(x => saysOf(w).slice(0, 4).map(y => (x + ' ' + y).trim())), ['']).slice(0, 12).forEach(say => out.push({k, say, off:0}));
    if (l.length > 1) l.filter(w => w.length > 3).forEach(w => saysOf(w).slice(0, 3).forEach(say => out.push({k, say, off:.7}))); });
  return out;
}
const voiceTail = (raw, tail) => { const r = String(raw || '').trim(), t = tail || r.split(/\s+/).slice(1).join(' '); return t.replace(/[^a-zčćžšđ]/gi, '').length > 3 ? t : r; }; // bez prve riječi (naredbe)
function voiceGuess(raw, tail, rank) { // brisanje: ako ništa nije nađeno, ponudi najsličnije; ako je nađeno drugo, dodaj ono što zvuči bliže
  const l = ui.vout || [], ids = list => (rank || []).map(([k, c]) => [(list ? S.shop : S.stock).find(i => i.name.toLowerCase() === k), c]).filter(x => x[0]);
  const asks = l.filter(x => x.ask); if (asks.length === 1 && l.length === 1) { const x = asks[0], top = ids(x.list)[0]; if (!x.p || x.p.qty == null) x.heard = tail; if (top && top[1] > -1 && !x.ask.includes(top[0].id)) x.ask = [top[0].id, ...x.ask].slice(0, 6); return true; }
  const verb = /(^| )(i )?(i[zs][bp]|obri|[zp]?o?bris|makn|maks|uklon|skin|izbac|delet|potro|porab)/.test(vf(raw)), lost = l.length > 0 && l.every(x => x.help); // naredba se ne razumije, ali artikal možda da
  if (asks.length || l.some(x => x.undo || x.recs || x.cook || /^(✓|🛒|Imaš)/.test(x.t || '')) || !(verb || lost)) return false;
  const c = ids(false).filter((x, i, a) => x[1] > a[0][1] - 2 && (verb || a[0][1] > -3)).slice(0, 3); if (!c.length) return false; ui.vout = [{ask:c.map(x => x[0].id), p:{name:c[0][0].name, qty:null}, list:false, said:'', guess:true, any:!verb, cmd:'buy', heard:tail}]; return true;
}
function voiceAlt(rank, tail) { // dodavanje i pitanja: ako liči na nešto tvoje, predloži to
  const l = ui.vout || [], x = l[0]; if (l.length !== 1 || !x.nm || !rank || !rank.length) return false; const own = rank.find(([k]) => k === x.nm.toLowerCase() || sameItem(k, x.nm)), base = own ? own[1] : -9;
  if (own && own[1] > -.8) return false; const a = rank.filter(([k, c]) => c > -1.8 && c > base && c > rank[0][1] - 1 && !sameItem(k, x.nm)).slice(0, 3).map(([k]) => voiceMine().find(n => n.toLowerCase() === k)).filter(Boolean); if (!a.length) return false; x.alt = a; x.heard = tail; return true;
}
function voicePickAlt(k, name) { // „Možda misliš“: vrati prethodno, uradi isto s pravim artiklom i zapamti izgovor
  const x = (ui.vout || [])[k]; if (!x || !x.cmd) return; if (ui.vsnap) { const o = JSON.parse(ui.vsnap); S.stock = o.stock; S.shop = o.shop; ui.vsnap = null; save(); }
  if (x.p.qty == null) voiceLearn(name, x.heard); ui.vlast = null; const l = voiceDo('', [{cmd:x.cmd, items:[{...x.p, name}]}]); render(); voiceOut(l);
}
function voiceFix(v) { // promašio je, pa si naredbu ispravio rukom: zapamti izgovor
  const h = ui.vlast; ui.vlast = null; if (!h || !h.tail || h.v === v) return; const c = voiceParse(v), it = c.length === 1 && c[0].items.length === 1 ? c[0].items[0] : null; if (!it || it.qty != null) return;
  const f = voiceFind(it.name, [...S.stock, ...S.shop]).sure, name = f.length ? f[0].name : voiceName(it.name); const ok = voiceLearn(name, h.tail); if (!voiceMine().some(n => n.toLowerCase() === name.toLowerCase())) { S.prefs.known = [...voiceMine(), name].slice(-250); save(); } if (ok) toast(`Zapamćeno: ${name}`);
}
function voiceLex() { // riječi koje mikrofon očekuje; tvoje imaju prednost, a nazivi od 2-3 riječi slušaju se i zajedno
  const m = new Map(), used = new Set(), split = n => n.toLowerCase().split(/[^a-zčćžšđ]+/).filter(w => w.length > 2);
  const put = (w, s, b) => { s = s.filter(x => !used.has(x)); if (!s.length) return; s.forEach(x => used.add(x)); if (m.has(w)) m.get(w).s.push(...s); else m.set(w, {w, s, b}); };
  const add = (names, b) => names.forEach(n => { const l = split(n); if (l.length > 1 && l.length < 4) put(l.join(' '), l.reduce((a, w) => a.flatMap(x => saysOf(w).slice(0, 4).map(y => (x + ' ' + y).trim())), ['']).slice(0, 16), b); l.forEach(w => put(w, saysOf(w), b)); });
  V_CMD.forEach(w => { put(w, [w], 2.6); if (m.get(w) && /^(izb|zb|pob|bri|obr|mak|ukl|ski|bac|pot|por|poj|pop|nes|zma|pok|dod|sta|uba|upi|tre|rab|kup|fal|uzm)/.test(w) && !/kupov/.test(w)) m.get(w).c = 1; });
  mineSay().forEach(([n, l]) => put(n, l, 3.2)); add([...S.stock, ...S.shop].map(i => i.name).slice(-300), 3.2); add(voiceMine(), 2.6); add(S.recipes.map(r => r.title).slice(-150), 2.4); add(Object.values(S.codes).map(c => c.n).slice(-150), 2.4); add(V_NOM, 2.2); add(V_ENP, 2.8); add([...V_EN.keys()], 2.2);
  return [...m.values()];
}
function voiceSnapWords(t) { // „čokovada“ -> „čokolada“: nepoznatu riječ zamijeni poznatom ako se razlikuje za jedno slovo
  const words = [...new Set([...S.stock, ...S.shop].map(i => i.name).concat(V_NOM).flatMap(n => n.toLowerCase().split(/[^a-zčćžšđ]+/)).filter(w => w.length > 3))], RX = [...V_UNIT.map(u => u[0]), V_LIST, V_HOME, V_BOX, V_COOK, V_RWORD, V_Q], verbs = 'izbriši zbriši pobriši obriši makni ukloni skini izbaci baci potrošio potrošila potrošili porabil pojeo pojela popio popila nestalo zmanjkalo pokvarilo dodaj stavi ubaci treba trebam rabim kupio kupila kupili fali'.split(' ');
  const known = f => f.length < 4 || /^(zelen|crven|cerven|bijel|crn|zut|plav|suh|suv|kisel|slatk|ljut|svjez|mlad|domac|mljeven|mlet|dimljen|pecen|kuhan)/.test(f) || V_EN.has(f) || V_NUM[f] !== undefined || V_FILL.has(f) || vtype(f) || RX.some(x => x.test(f)) || V_SYN.some(([, x]) => x.test(f)) || /^(istic|istek|recept|sedmic|tjed|teden|sutra|imaju)/.test(f) || words.some(w => kcut(vf(w)) === kcut(f));
  return t.split(' ').map((w, k) => { const m = w.match(/^(.*?)([.,?!]*)$/), f = vf(m[1]); if (known(f)) return w; const c = (k < 2 && verbs.find(x => near(vf(x), f))) || words.find(x => near(vf(x), f)) || words.find(x => vf(x).length > 4 && near(kcut(vf(x)), kcut(f))); return c ? c + m[2] : w; }).join(' ');
}
const ST = {rec:null};
function micStop() { const x = ST.rec; ST.rec = null; if (!x) return; clearInterval(x.tm); try { x.node && x.node.disconnect(); x.src && x.src.disconnect(); } catch {} if (x.stream) x.stream.getTracks().forEach(t => t.stop()); if (x.ctx && x.ctx.state !== 'closed') x.ctx.close().catch(() => {}); const m = $('#vmic'); if (m) { m.classList.remove('on', 'lv'); m.style.removeProperty('--lv'); } }
const micMode = v => { try { if (v !== undefined) localStorage.setItem('micm', v); return localStorage.getItem('micm') || '0'; } catch { return '0'; } }; // 0 = čist zvuk, 1 = telefon uklanja šum; kad ne razumije, sljedeći put proba drugi način
async function micStart() { // snima dok govoriš, sam stane kad ušutiš
  voiceStop(); const x = ST.rec = {parts:[], n:0, t0:performance.now(), spoke:0, last:0, floor:.008}; vmsg('Uključujem mikrofon…');
  if (!ASR.ready) asrSend('load').catch(() => {}); // učitava se dok govoriš
  try {
    x.ctx = new (window.AudioContext || window.webkitAudioContext)(); x.ctx.resume().catch(() => {});
    const st = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:micMode() === '1', noiseSuppression:micMode() === '1', autoGainControl:true}});
    if (ST.rec !== x) { st.getTracks().forEach(t => t.stop()); x.ctx.close().catch(() => {}); return; }
    x.stream = st; if (x.ctx.state !== 'running') await x.ctx.resume(); x.rate = x.ctx.sampleRate; x.src = x.ctx.createMediaStreamSource(st); x.node = x.ctx.createScriptProcessor(2048, 1, 1); x.t0 = performance.now();
    x.node.onaudioprocess = e => {
      if (ST.rec !== x) return; const d = e.inputBuffer.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const v = Math.sqrt(s / d.length), now = performance.now();
      x.parts.push(new Float32Array(d)); x.n += d.length; if (!x.live) { x.live = 1; vmsg('Govori…'); } x.floor = v < x.floor ? x.floor * .7 + v * .3 : Math.min(.03, x.floor * 1.004);
      const loud = v > Math.max(.003, x.floor * 2.6); if (loud) { if (!x.spoke || (x.spoke < 3 && now - x.last > 700)) { x.spoke = 0; x.from = x.n - d.length; } x.spoke++; x.last = now; x.to = x.n; if (x.spoke === 3) vmsg('Slušam…'); } const m = $('#vmic'); if (m) m.style.setProperty('--lv', Math.min(1, v * 9).toFixed(2));
    };
    x.src.connect(x.node); x.node.connect(x.ctx.destination); const m = $('#vmic'); if (m) m.classList.add('on', 'lv');
    x.tm = setInterval(() => {
      if (ST.rec !== x) return; const now = performance.now(), dur = now - x.t0;
      if (!x.n && dur > 3000) { micStop(); vmsg('Mikrofon ne šalje zvuk. Zatvori i ponovo otvori aplikaciju.'); }
      else if (x.spoke < 3 && dur > 7000) { micStop(); vmsg('Ništa nisam čuo. Dodirni mikrofon i probaj opet.'); }
      else if ((x.spoke >= 3 && now - x.last > 1300) || dur > 12000) micDone();
    }, 100);
  } catch (e) { if (ST.rec !== x) return; micStop(); vmsg(/NotAllowed|Security/.test(e.name) ? 'Mikrofon nije dozvoljen. Zatvori i otvori aplikaciju, pa kad telefon pita, dodirni „Dozvoli“.' : /NotFound/.test(e.name) ? 'Ovaj uređaj nema mikrofon.' : 'Mikrofon se nije uključio (' + (e.name || 'greška') + '). Probaj opet.'); }
}
async function to16k(parts, n, rate) {
  const a = new Float32Array(n); let o = 0; parts.forEach(p => { a.set(p, o); o += p.length; }); if (rate === 16000) return a;
  try { const c = new OfflineAudioContext(1, Math.ceil(n * 16000 / rate), 16000), b = c.createBuffer(1, n, rate), s = c.createBufferSource(); b.copyToChannel(a, 0); s.buffer = b; s.connect(c.destination); s.start(); return new Float32Array((await c.startRendering()).getChannelData(0)); }
  catch { const k = rate / 16000, r = new Float32Array(Math.floor(n / k)); for (let i = 0; i < r.length; i++) { const f = Math.floor(i * k), t = Math.max(f + 1, Math.floor((i + 1) * k)); let v = 0; for (let j = f; j < t; j++) v += a[j]; r[i] = v / (t - f); } return r; }
}
async function micDone() {
  const x = ST.rec; if (!x) return; micStop(); if (!x.n) { vmsg('Dodirni mikrofon i govori.'); return; } const my = ASR.my = {}; vmsg(ASR.ready ? 'Razmišljam…' : 'Učitavam prepoznavanje…');
  try {
    const cut = (await to16k(x.parts, x.n, x.rate)), k = 16000 / x.rate, pcm = x.spoke >= 3 ? cut.slice(Math.max(0, Math.floor(x.from * k) - 8000), Math.ceil(x.to * k) + 8000) : cut; let pk = 0; for (const v of pcm) if (Math.abs(v) > pk) pk = Math.abs(v); if (pk > .0005) for (let i = 0; i < pcm.length; i++) pcm[i] *= .8 / pk;
    const {text:best, raw, tail, rank} = await asrSend('run', pcm, voiceLex(), voiceItems()), text = !voiceReady(best) && raw && voiceReady(raw) ? raw : best; if (ASR.my !== my || !$('#vin')) return; const heard = text.replace(/\s+([.,!?])/g, '$1').replace(/[.,!]+$/, '').trim(), v = voiceSnapWords(heard);
    if (!v) { vmsg('Nisam razumio. Dodirni mikrofon i probaj opet.'); return; } $('#vin').value = v; vmsg('Čuo sam: „' + v + '“. Za novu naredbu dodirni mikrofon.'); const own = voiceTail(raw, tail); ui.vlast = {v, tail:own}; voiceRun(v); if ($('#vres') && (voiceGuess(raw + ' ' + v, own, rank) || voiceAlt(rank, own))) voiceOut(ui.vout); if ((ui.vout || []).some(x => x.help || x.guess)) micMode(micMode() === '1' ? '0' : '1');
  } catch (e) { console.warn('asr', e); if (ASR.my !== my) return; asrFree(); vmsg('Prepoznavanje nije uspjelo. Probaj opet. (' + e.message + ')'); }
}
let vauto = 0, vlen = 0;
function voiceKeys() { noVoice(2); if (asrFlag() === '1') vmsg('Dodirni mikrofon i govori.'); else voiceOffer(); }
function voiceOffer() { // prvi put: ponudi preuzimanje
  const g = $('#vget'), m = $('#vmic'); if (!g) return; m.hidden = true; if (ASR.busy) { asrBar(); return; } g.hidden = false; if (asrFlag() === 'x') g.textContent = '↻ Probaj opet';
  vmsg(asrFlag() === 'x' ? 'Prošli put telefon nije uspio učitati prepoznavanje govora (vjerovatno memorija). Zatvori druge aplikacije i probaj opet.' : 'Prvi put treba preuzeti prepoznavanje govora: 142 MB, besplatno i samo jednom. Poslije radi i bez interneta, a tvoj glas ostaje na telefonu.');
}
function voiceTyped(el, e) { // diktat ubacuje cijele riječi odjednom, prsti slovo po slovo
  const grow = el.value.length - vlen, dict = grow > 1 || (e.data || '').length > 1; vlen = el.value.length;
  if (vrec) return; const was = !!vauto; clearTimeout(vauto); vauto = 0; if (!el.value.trim() || !(dict || was) || grow < 0) return;
  vauto = setTimeout(() => { vauto = 0; if ($('#vin') !== el) return; const v = el.value.trim(); if (!v || !voiceReady(v)) return; el.blur(); voiceRun(v); el.value = ''; vlen = 0; vmsg('Čuo sam: „' + v + '“. Za novu naredbu dodirni mikrofon.'); }, 1800);
}
const voiceReady = v => !!voiceKind(v) || voiceParse(v).some(c => c.items.length) || (ui.vout || []).some(x => x.ask);
function voiceSheet() { ui.vsnap = null; ui.vout = []; ui.vlast = null;
  modal(`<h3>Šta da uradim?</h3><button id="vmic" class="vmic" data-a="vmic" aria-label="Reci naredbu">${MIC}</button><p id="vmsg" class="muted" role="status" style="text-align:center;margin-bottom:12px"></p>
    <div id="vbar" class="vbar" hidden><i></i></div><button id="vget" class="btn" data-a="vget" hidden>⬇︎ Preuzmi (najbolje preko Wi-Fija)</button>
    <form id="vform" class="row field"><input id="vin" aria-label="Naredba" placeholder="npr. izbriši mlijeko" autocomplete="off" enterkeyhint="go"><button class="btn addb">OK</button></form><div id="vres" role="status">${voiceHelp()}</div>
    <button class="btn s" data-a="closem">Gotovo</button>`);
  if (!ownMic()) voiceListen(); else if (asrFlag() === '1') micStart(); else voiceOffer();
}
function voiceListen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; voiceStop(); if (!SR) { voiceKeys(true); return; }
  let got = false, done = false; const x = vrec = new SR(); x.lang = 'hr-HR'; x.interimResults = true; x.maxAlternatives = 4; // bosanski telefoni ne nude, hrvatski razumije isto
  const fail = hard => { if (vrec !== x || done) return; done = true; voiceStop(); if (!got) noVoice(hard ? 2 : noVoice() + 1); voiceKeys(false); };
  x.onresult = e => {
    if (vrec !== x || done) return; const res = e.results[e.results.length - 1]; if (!got) { got = true; noVoice(0); } clearTimeout(vtm);
    $('#vin').value = [...e.results].map(k => k[0].transcript).join(' ').trim();
    if (!res.isFinal) { vtm = setTimeout(() => { try { x.stop(); } catch {} }, 2500); return; }
    done = true; const alts = [...res].map(k => k.transcript.trim()).filter(Boolean); // uzmi varijantu koja pogađa nešto iz zaliha
    const good = alts.find(k => { if (voiceKind(k)) return true; const p = voiceParse(k); return p.length && p.every(c => c.items.length && (!/^(del|ask)/.test(c.cmd) || c.items.every(i => voiceFind(i.name, c.cmd === 'dellist' ? S.shop : S.stock).sure.length))); }) || alts.find(k => voiceParse(k).some(c => c.items.length)) || alts[0] || '';
    $('#vin').value = good; voiceStop(); vmsg('Dodirni mikrofon za novu naredbu.'); if (good) voiceRun(good);
  };
  x.onerror = e => { if (vrec !== x) return; if (e.error === 'not-allowed') { voiceStop(); vmsg('Mikrofon nije dozvoljen. Dozvoli ga kad telefon pita.'); } else if (e.error === 'no-speech') { noVoice(noVoice() + 1); voiceStop(); vmsg('Ništa nisam čuo. Dodirni mikrofon i probaj opet.'); } else fail(/service|language/.test(e.error)); };
  x.onend = () => { if (vrec === x && !done) { voiceStop(); if (got) vmsg('Provjeri tekst i dodirni OK.'); else { noVoice(noVoice() + 1); if (noVoice() >= 2) voiceKeys(false); else vmsg('Ništa nisam čuo. Dodirni mikrofon i probaj opet.'); } } };
  try { x.start(); $('#vmic').classList.add('on'); vmsg('Slušam…'); vtm = setTimeout(() => fail(false), 9000); } catch { fail(false); }
}
/* ---------- skeniranje barkoda ----------
   Kod se čita na telefonu (barcode-detector, MIT). Naziv dolazi iz besplatne baze Open Food Facts;
   ono što baza nema upišeš jednom i aplikacija to pamti uz barkod. */
const BAR = '<svg class="bar" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5v14M7 5v14M10 5v14M14 5v14M17 5v14M21 5v14"/></svg>';
const SC = {stream:null, on:false, hold:false, last:'', seen:0, det:null, run:0};
const eanOk = c => /^(\d{8}|\d{12,13})$/.test(c) && [...c].reverse().reduce((a, d, i) => a + d * (i % 2 ? 3 : 1), 0) % 10 === 0;
const inStoreCode = c => c.length === 13 && /^(2|02)/.test(c); // vagana roba: ostatak broja je težina ili cijena
const codeKey = c => { c = c.length === 12 ? '0' + c : c; return inStoreCode(c) ? c.slice(0, 7) + '*' : c; };
// vrste iz baze -> naziv kod nas; u bazi vrste idu od opšte ka užoj, pa se gleda od kraja
const OFF_CAT = Object.fromEntries(`greek-style-yogurts=Grčki jogurt|skyrs=Skyr|yogurts=Jogurt|kefirs=Kefir|plant-based-milk-alternatives=Biljno mlijeko|oat-based-drinks=Zobeno mlijeko|soy-based-drinks=Sojino mlijeko|almond-based-drinks=Bademovo mlijeko|coconut-milks=Kokosovo mlijeko|milks=Mlijeko|butters=Maslac|margarines=Margarin|sour-creams=Kiselo vrhnje|creams=Vrhnje|cottage-cheeses=Zrnati sir|mozzarella=Mozzarella|feta=Feta sir|cream-cheeses=Krem sir|mascarpone=Mascarpone|ricotta=Ricotta|gouda=Gauda|emmentaler=Ementaler|parmigiano-reggiano=Parmezan|grana-padano=Parmezan|cheeses=Sir|chicken-eggs=Jaja|eggs=Jaja|prosciutti=Pršut|hams=Šunka|salami=Salama|frankfurter-sausages=Hrenovke|sausages=Kobasica|bacon=Slanina|pates=Pašteta|chicken-breasts=Pileća prsa|chickens=Piletina|turkeys=Puretina|beef=Junetina|pork=Svinjetina|ground-meats=Mljeveno meso|smoked-salmons=Dimljeni losos|salmons=Losos|tunas=Tuna|sardines=Sardine|mackerels=Skuša|shrimps=Škampi|spaghetti=Špagete|gnocchi=Njoki|pastas=Tjestenina|basmati-rices=Basmati riža|rices=Riža|corn-semolinas=Palenta|couscous=Kuskus|cereal-semolinas=Griz|toasts=Tost|tortillas=Tortilje|breads=Hljeb|flours=Brašno|brown-sugars=Smeđi šećer|sugars=Šećer|salts=So|honeys=Med|jams=Džem|hazelnut-spreads=Krem od lješnjaka|chocolate-spreads=Čokoladni namaz|peanut-butters=Kikiriki maslac|chocolates=Čokolada|biscuits=Keks|crisps=Čips|candies=Bombone|mueslis=Musli|granolas=Granola|oat-flakes=Zobene pahuljice|rolled-oats=Zobene pahuljice|corn-flakes=Kukuruzne pahuljice|breakfast-cereals=Žitarice|coffees=Kafa|teas=Čaj|waters=Voda|colas=Cola|iced-teas=Ledeni čaj|orange-juices=Sok od narandže|apple-juices=Sok od jabuke|fruit-juices=Voćni sok|beers=Pivo|wines=Vino|olive-oils=Maslinovo ulje|sunflower-oils=Suncokretovo ulje|vegetable-oils=Ulje|balsamic-vinegars=Balzamični ocat|vinegars=Ocat|ketchup=Kečap|mayonnaises=Majoneza|mustards=Senf|pestos=Pesto|tomato-pastes=Koncentrat paradajza|tomato-sauces=Umak od paradajza|tomato-purees=Pasirani paradajz|canned-tomatoes=Pelati|kidney-beans=Crveni grah|beans=Grah|chickpeas=Slanutak|lentils=Leća|canned-sweet-corn=Kukuruz u konzervi|sweet-corn=Kukuruz|green-peas=Grašak|olives=Masline|gherkins=Kiseli krastavci|ajvar=Ajvar|hummus=Humus|ice-creams=Sladoled|pizzas=Pizza|walnuts=Orasi|hazelnuts=Lješnjaci|almonds=Bademi|peanuts=Kikiriki|cashew-nuts=Indijski oraščići|dates=Datule|raisins=Grožđice|puddings=Puding|tofu=Tofu|yeasts=Kvasac|baking-powders=Prašak za pecivo|french-fries=Pomfrit`.split('|').map(x => x.split('=')));
function offName(p) {
  const own = ['sl', 'bs', 'hr', 'sr'].map(l => p['product_name_' + l]).find(Boolean), c = [...(p.categories_tags || [])].reverse();
  for (const t of c) { const n = OFF_CAT[t.replace(/^en:/, '')]; if (n) return n; }
  return String(own || p.product_name || '').trim();
}
function offQty(p) {
  const q = +p.product_quantity, u = p.product_quantity_unit; if (!(q > 0) || (u !== 'g' && u !== 'ml')) return '';
  const [n, v] = showQty(q, u); return String(Math.round(n * 1000) / 1000).replace('.', ',') + ' ' + v;
}
async function lookupCode(code) {
  const key = codeKey(code), m = S.codes[key]; if (m) return {st:'mem', n:m.n, q:inStoreCode(code) ? '' : m.q};
  if (inStoreCode(code)) return {st:'store'};
  try {
    const x = await fetchT('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?product_type=all&fields=product_name,product_name_sl,product_name_bs,product_name_hr,product_name_sr,brands,product_quantity,product_quantity_unit,categories_tags', {}, 9000);
    if (x.status === 404) return {st:'none'}; if (!x.ok) return {st:'net'};
    const p = (await x.json()).product || {}, n = offName(p); if (!n) return {st:'none'};
    return {st:'ok', n, q:offQty(p), full:[p.product_name_sl || p.product_name, (p.brands || '').split(',')[0]].filter(Boolean).join(', ')};
  } catch { return {st:'net'}; }
}
let scanLib;
const loadScan = () => scanLib = scanLib || new Promise((ok, no) => {
  const e = document.createElement('script'); e.src = 'https://cdn.jsdelivr.net/npm/barcode-detector@3.2.6/dist/iife/ponyfill.js'; e.crossOrigin = 'anonymous';
  e.integrity = 'sha384-SC+eeXw6D/wcY+7WXZ/FOrAewXC8KjstorLGl/wE/i/pnh5n3WzfaIuDyOHylAof'; e.onload = ok; e.onerror = () => { scanLib = null; e.remove(); no(new Error('scanlib')); }; document.head.append(e);
}).then(() => {
  const B = window.BarcodeDetectionAPI; B.prepareZXingModule({overrides:{locateFile:(p, pre) => p.endsWith('.wasm') ? 'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/reader/' + p : pre + p}});
  SC.det = new B.BarcodeDetector({formats:['ean_13', 'ean_8', 'upc_a']});
});
async function readCode(src) { await loadScan(); const l = [...new Set((await SC.det.detect(src)).map(x => x.rawValue).filter(eanOk))]; return l.length === 1 ? l[0] : ''; } // dva različita broja = nesigurno, čitaj opet
function camFrame(v) { // samo vidljivi dio slike, uvećan: nakrivljeni i sitni barkodovi se tako čitaju pouzdano
  const b = $('#cam').getBoundingClientRect(), vw = v.videoWidth, vh = v.videoHeight, k = b.width && b.height ? b.width / b.height : 1.2;
  const w = Math.min(vw, vh * k), h = Math.min(vh, vw / k), z = Math.min(2, 1800 / w), c = SC.cv = SC.cv || document.createElement('canvas');
  c.width = Math.round(w * z); c.height = Math.round(h * z); c.getContext('2d', {willReadFrequently:true}).drawImage(v, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, c.width, c.height); return c;
}
const scanMsg = t => { if ($('#scmsg')) $('#scmsg').textContent = t; };
function scanStop() { SC.on = false; SC.run++; if (SC.stream) SC.stream.getTracks().forEach(t => t.stop()); SC.stream = null; }
async function scanSheet() {
  modal(`<h3>Skeniraj barkod</h3><div class="cam" id="cam"><video id="cv" playsinline muted autoplay></video><i></i></div><p id="scmsg" class="muted" role="status">Pokrećem kameru…</p><div id="scres"></div>
    <div id="scman"><form id="codeform" class="row field"><input id="codein" inputmode="numeric" aria-label="Broj barkoda" placeholder="ili upiši broj ispod crtica" autocomplete="off"><button class="btn addb">OK</button></form>
    <label class="btn s">📷 Uslikaj barkod<input id="codefile" type="file" accept="image/*" capture="environment" hidden></label></div><button class="btn s" data-a="closem">Gotovo</button>`);
  Object.assign(SC, {hold:false, last:'', seen:0}); const run = SC.run, v = $('#cv');
  const lib = loadScan().then(() => true, () => false);
  try {
    const st = await navigator.mediaDevices.getUserMedia({audio:false, video:{facingMode:'environment', width:{ideal:1920}, height:{ideal:1080}}});
    if (run !== SC.run) { st.getTracks().forEach(t => t.stop()); return; }
    SC.stream = st; v.srcObject = st; await v.play().catch(() => {});
  } catch (e) {
    if (run !== SC.run) return; $('#cam').hidden = true;
    scanMsg(e && e.name === 'NotAllowedError' ? 'Kamera nije dozvoljena. Dozvoli je u postavkama telefona, ili ispod uslikaj barkod.' : 'Kamera nije dostupna. Uslikaj barkod ili upiši broj.'); return;
  }
  if (!await lib) { if (run === SC.run) scanMsg('Čitač se nije učitao (mreža?). Upiši broj ispod crtica.'); return; }
  if (run !== SC.run) return;
  if (!SC.hold) scanMsg('Uperi kameru u barkod.'); SC.on = true; let prev = '';
  const tick = async () => {
    if (run !== SC.run) return;
    if (!SC.hold && v.readyState >= 2) {
      let c = ''; try { c = await readCode(camFrame(v)); } catch {}
      if (run !== SC.run) return;
      if (c && c === SC.last) SC.seen = Date.now(); else if (SC.last && Date.now() - SC.seen > 1200) SC.last = ''; // isti proizvod tek kad ga skloniš
      if (c && c !== SC.last && c === prev && !SC.hold) onCode(c); // dva ista čitanja zaredom
      prev = c;
    }
    setTimeout(tick, 160);
  };
  tick();
}
async function onCode(code) {
  SC.hold = true; SC.last = code; SC.seen = Date.now(); const run = SC.run; try { navigator.vibrate && navigator.vibrate(60); } catch {}
  $('#cam').classList.add('off'); $('#scman').hidden = true; scanMsg('Tražim proizvod…');
  const x = await lookupCode(code); if (run !== SC.run || !$('#scres')) return;
  scanMsg({mem:'Ovaj proizvod već znam.', ok:x.full || '', none:'Baza nema ovaj proizvod. Upiši ga jednom i sljedeći put ću ga prepoznati.', store:'Ovo je barkod same trgovine (vagana roba). Upiši šta je i zapamtit ću.', net:'Ne mogu do baze (mreža). Upiši naziv i zapamtit ću ga.'}[x.st]);
  const a = x.n ? aisleOf(x.n) : '', exp = SHELF[a] ? addDays(SHELF[a]) : '';
  $('#scres').innerHTML = `<form id="scanform" data-key="${esc(codeKey(code))}"><div class="field"><label for="sc-n">Naziv</label><input id="sc-n" value="${esc(x.n || '')}" placeholder="npr. Mlijeko" autocomplete="off"></div>
    <div class="two"><div class="field"><label for="sc-q">Količina</label><input id="sc-q" value="${esc(x.q || '')}" placeholder="npr. 500 g" autocomplete="off"></div><div class="field"><label for="sc-e">Rok${exp ? ' (procjena)' : ''}</label><input id="sc-e" type="date" value="${exp}"></div></div>
    <button class="btn">＋ Dodaj u zalihe</button></form><button class="btn s" data-a="scanskip">Preskoči</button>`;
  if (!x.n) $('#sc-n').focus();
}
function scanNext(msg) {
  if (!$('#scres')) return; $('#scres').innerHTML = ''; $('#scman').hidden = false; $('#cam').classList.remove('off'); SC.seen = Date.now(); SC.hold = false; scanMsg(msg);
}
function scanAdd(key) {
  const n = $('#sc-n').value.trim(), qv = $('#sc-q').value.trim(); if (!n) { $('#sc-n').focus(); return; }
  const p = qv ? parseLine(qv + ' x') : null, b = p && p.qty != null ? toBase(p, 1) : null;
  S.codes[key] = {n, q:qv}; stockAdd(n, b ? b.q : null, b ? b.u : '', $('#sc-e').value, aisleOf(n)); save(); ui.sq = ''; render();
  scanNext(`✓ Dodano: ${n}. Skeniraj sljedeći.`);
}
const FOOD = [['🧻','toalet|papirnat|ubrus|maramic|salvet'],['🧼','sapun|deterdž|omekšiv|šampon'],['🍆','patlidž|patlidžan|jajčevec|melancan'],['🍨','sladoled'],['🧃','sok!|soka!|sokovi|džus|đus|nektar'],['🍺','pivo|piva!'],['🍷','vino|vina!'],['🥤','cola|kola!|coca|fanta|sprite|cockta|gazir'],['💧','voda|mineraln|radensk'],
  ['🫙','džem|đem|pekmez|marmelad|ajvar|pinđur|kiseli krastav|kisele krastav|kisela paprik|kisele paprik|turšij|slatko!'],['🍫','čokol|nutel|linolad|eurokrem|kakao'],['🍯','med!|meda!'],['🥜','kikirik|peanut|arašid'],
  ['🥛','mlijek|mleko|mleka|jogurt|kefir|vrhnj|pavlak|smetan|mileram'],['🧈','maslac|puter|putar|margarin|maslo'],['🥚','jaj'],['🧀','sir!|sira!|sirevi|kajmak|mozzarel|mozarel|feta|parmez|parmes|gauda|gouda|trapist|ementaler|mascarpone|ricotta|krem sir'],
  ['🍗','pile|puret|puran|batak|bataci|krilc|kokoš'],['🥓','slanin|špek|pancet'],['🌭','hrenov|viršl|kobas|sudžuk'],['🍖','rebra|rebarc|suho meso|pršut|šunk'],['🥩','june|goved|telet|mljeven|mlevn|meso|mesa!|svinj|biftek|ćevap|pljeskav|vratin|janj'],
  ['🍤','škamp|kozic|gambor'],['🦑','lignj|hobotnic'],['🐟','riba!|ribe!|ribu!|riblj|losos|tuna|tunj|skuš|oslić|sardin|inćun|pastrv|brancin|orad'],
  ['🥔','krompir|krumpir|kumpir|krtol|pomfrit'],['🍅','paradajz|rajčic|pomidor|pelat|pasat'],['🧄','češnjak|česan|bijeli luk|beli luk'],['🧅','luk|kapul|čebul'],['🥕','mrkv|karot|šargarep|korenj'],['🥦','brokul|karfiol|cvjetač'],['🥬','kupus|zelje|kelj|blitv|špinat|salat|rukol|peršun|spanać'],['🌽','kukuruz|kokic|koruz'],['🫑','paprik'],['🌶️','feferon|čili|chili'],['🥒','krastav|tikvic|bučk'],['🍄','gljiv|šampinjon|vrganj|pečurk|gob'],['🎃','tikva|bundev|buča'],['🥑','avokad'],
  ['🍎','jabuk|jabolk'],['🍌','banan'],['🍋','limun|limet|limon'],['🍊','naran|pomorand|mandarin'],['🍓','jagod'],['🍇','grožđ|grozd'],['🍐','krušk|krušak|hrušk'],['🍑','bresk|kajsij|marelic'],['🍒','višnj|trešnj|češnj'],['🍉','lubenic|karpuz'],['🍈','dinj'],['🥝','kivi'],['🍍','ananas'],['🫐','borovnic|malin|kupin'],['🥭','mango'],['🥥','kokos'],
  ['🍞','kruh|hljeb|hleb|tost'],['🥐','kroasan|kifl|peciv'],['🫓','lepin|somun|tortilj|jufk|kore!|pogač'],['🍚','riža|riže|rižu|pirin'],['🍝','špaget|tjesten|testen|makaron|rezanc|mlinci|njok|pasta!'],['🥣','zob|musli|granol|pahuljic|palent|polent|griz'],['🌰','orah|orasi|lješnj|badem|kesten|pistaci|indijsk|makadam|macadam'],
  ['☕','kafa|kafe|kava|kave|nescaf'],['🍵','čaj'],['🍪','keks|biskvit|napolitan|piškot']].map(([e, w]) => [e, kw(w)]);
function foodEmoji(i) {
  const a = stockType(i), n = fold(i.name), hit = t => FOOD.find(([, re]) => re.test(t)), own = AISLES.find(x => x[0] === a) || AISLES[AISLES.length - 1];
  if (['spices', 'baby', 'pets', 'baking', 'oil'].includes(a)) return own[1];
  const f = hit(headOf(n)) || (['home', 'hygiene'].includes(a) ? null : hit(n));
  return f ? f[0] : own[1];
}
function vStock() {
  return `${hdr('Zalihe', MICB)}
  ${S.stock.length ? `<div class="row field"><input id="sq" type="search" aria-label="Pretraži zalihe" placeholder="Pretraži zalihe" autocomplete="off" value="${esc(ui.sq || '')}"><button class="btn addb" data-a="scan" aria-label="Skeniraj barkod">${BAR}</button><button class="btn addb" data-a="sadd" aria-label="Dodaj u zalihe">＋</button></div>` : ''}
  <div id="slist">${stockList()}</div>`;
}
function stockHit(q) { // „krump“ nađe i „Krompir“
  const words = fold(q).split(' ').filter(Boolean), sets = words.map(w => {
    const v = vf(w), set = new Set(); if (v.length < 3) return set; const c = vcanon(v);
    if (V_SYN.some(([k]) => k === c)) set.add(c); else V_NOM.forEach(x => { const y = vf(x); if (!y.includes(' ') && y.startsWith(v)) set.add(vcanon(y)); });
    return set;
  });
  return i => { const n = fold(i.name), c = vcanon(i.name).split(' '); return words.every((w, k) => n.includes(w) || c.some(x => sets[k].has(x))) || (words.length > 1 && voiceFind(q, [i]).sure.length > 0); };
}
function stockList() {
  if (!S.stock.length) return `<div class="empty"><b>🧊</b>Frižider je prazan.<br>Dodaj šta imaš, ili u Kupovini dodirni „Prebaci kupljeno u zalihe“.</div><button class="btn" data-a="sadd">＋ Dodaj namirnicu</button><button class="btn s bari" data-a="scan">${BAR} Skeniraj barkod</button><button class="btn s" data-a="receipt">🧾 Dodaj s računa</button>`;
  const words = fold(ui.sq).split(' ').filter(Boolean), hit = stockHit(ui.sq);
  const loc = ui.loc || 'all', all = stockSorted().filter(hit), soon = expiring();
  const food = i => `<button class="food" data-a="sedit" data-id="${i.id}"><span class="e" aria-hidden="true">${foodEmoji(i)}</span><b>${esc(i.name)}</b>${stockQty(i) ? `<small>${esc(stockQty(i))}</small>` : ''}${expBadge(i)}</button>`;
  const shelves = it => { let h = ''; for (let k = 0; k < it.length; k += 3) h += `<div class="shelf">${it.slice(k, k + 3).map(food).join('')}</div>`; return h; };
  const order = [...AISLES.filter(a => a[0] !== 'produce'), ...AISLES.filter(a => a[0] === 'produce')]; // povrće ide u ladicu na dnu
  const places = LOCS.slice(1).filter(([k]) => loc === 'all' || loc === k).map(([k, n]) => {
    const mine = all.filter(i => locOf(i) === k); if (!mine.length) return '';
    return `<section class="place ${k}"><h2>${n.replace(/^\S+ /, '')}</h2><div class="bays">${order.map(([a, , an]) => { const it = mine.filter(i => stockType(i) === a); return it.length ? `<div class="bay ${a}" style="--n:${Math.min(it.length, 3)}"><h3>${an}</h3>${shelves(it)}</div>` : ''; }).join('')}</div></section>`;
  }).join('');
  return `<div class="scrollx tabsx">${LOCS.map(([k, n]) => `<button class="chip ${loc === k ? 'on' : ''}" data-a="sloc" data-id="${k}">${n}${k === 'all' ? '' : ` <small>${all.filter(i => locOf(i) === k).length}</small>`}</button>`).join('')}</div>
  ${words.length ? '' : `${soon.length ? `<div class="warnbox">⏰ Prvo potroši: ${soon.slice(0, 4).map(i => esc(i.name)).join(', ')}${soon.length > 4 ? '…' : ''}</div>` : ''}<button class="btn s" style="margin-top:0" data-a="cook">🍳 Šta mogu skuhati od ovoga?</button><button class="btn s" data-a="receipt">🧾 Dodaj s računa</button>`}
  ${places}
  ${words.length && !all.length ? `<div class="empty"><b>🔍</b>Nemaš „${esc(ui.sq.trim())}“ u zalihama.</div>` : all.length && !places ? `<div class="empty">Ovdje trenutno nema ništa.</div>` : ''}`;
}
function openDoor() { // vrata se otvore kad uđeš u Zalihe
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = document.createElement('div'); d.className = 'door'; d.innerHTML = '<i></i>'; d.setAttribute('aria-hidden', 'true');
  document.body.append(d); const end = () => d.remove(); d.firstChild.addEventListener('animationend', end); setTimeout(end, 900);
}
const STOP = new Set('svjez svjeza svjezi sitno nasjeckan nasjeckana nasjeckani mljeven mljevena mljeveni sobne temperature mala mali velika veliki srednja srednji kom komad komada slatki slatkog oko malo par prstohvat zlica zlice zlicica zlicice salica ukusu prema sok fresh large small chopped sliced diced ground finely cut into pieces the and for with'.split(' '));
const SYN = [[/^pile/, 'pile'], [/^krumpir/, 'krompir'], [/^rajcic/, 'paradaj'], [/^kruh/, 'hljeb'], [/^mleko/, 'mlijek'], [/^kupus/, 'kupus'], [/^jaj/, 'jaj'], [/^chicken/, 'pile'], [/^potato/, 'krompir'], [/^egg/, 'jaj'], [/^milk/, 'mlijek'], [/^onion/, 'luk'], [/^garlic/, 'cesnja']];
function stems(s) {
  return String(s).toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').replace(/[^a-z\s]/g, ' ').split(/\s+/)
    .filter(w => w.length >= 3 && !STOP.has(w)).map(w => { for (const [re, to] of SYN) if (re.test(w)) return to; const t = w.replace(/(ima|ama|om|em|a|e|i|o|u)$/, ''); return (t.length >= 3 ? t : w).slice(0, 6); });
}
function cookResults() {
  const ex = new Set(expiring().map(i => i.id)), pool = S.stock.map(i => ({n:i.name, k:'stock', soon:ex.has(i.id)})).sort((a, b) => b.soon - a.soon).concat(ui.extra.map(n => ({n, k:'extra'})), ['sol', 'papar', 'voda', 'ulje'].map(n => ({n, k:'basic'})));
  const res = S.recipes.map(r => {
    const ings = lines(r).filter(x => !isHead(x)).map(parseLine); let ok = 0, real = 0, exp = 0; const missing = [];
    ings.forEach(p => { const hit = pool.find(x => covers(x.n, p.name)); if (hit) { ok++; if (hit.k !== 'basic') real++; if (hit.soon) exp++; } else missing.push(p); });
    return {r, total:ings.length, ok, real, exp, missing};
  }).filter(x => x.total && x.real > 0);
  return res.sort((a, b) => ((b.exp > 0) - (a.exp > 0)) || (b.ok / b.total - a.ok / a.total) || a.missing.length - b.missing.length);
}
function vCook() {
  const res = cookResults(), nothing = !S.stock.length && !ui.extra.length;
  return `<div class="top"><button class="link" data-a="stockback">‹ Zalihe</button></div><h1>Šta mogu skuhati?</h1>
  <p class="muted" style="font-size:13px;line-height:1.45;margin-bottom:10px">Gledam tvoje recepte prema zalihama i onome što dodaš ovdje (sol, papar, vodu i ulje računam da imaš). Recepti s namirnicama koje uskoro ističu idu prvi.</p>
  <form id="cform" class="row field"><input id="cin" aria-label="Namirnica koju imaš" placeholder="Dodaj još nešto što imaš (npr. piletina, riža)" autocomplete="off"><button class="btn" aria-label="Dodaj" style="width:auto;margin:0;padding:12px 18px">＋</button></form>
  <div class="chips">${ui.extra.map((x, i) => `<button class="chip on" data-a="cxdel" data-id="${i}">${esc(x)} ✕</button>`).join('')}${S.stock.filter(i => !['home', 'hygiene', 'pets', 'baby'].includes(stockType(i))).map(i => `<span class="chip">${esc(i.name)}</span>`).join('')}</div>
  ${nothing ? `<div class="empty">Dodaj namirnice u Zalihe ili upiši ovdje šta imaš.</div>` : !res.length ? `<div class="empty">Nijedan od tvojih recepata ne koristi te namirnice.</div>` :
  res.slice(0, ui.cookAll ? 999 : 8).map(x => `<div class="item" style="display:block"><div class="row"><div class="sp"><b>${esc(x.r.title)}</b><div class="muted" style="font-size:12px">Imaš ${x.ok} od ${x.total} sastojaka${x.exp ? ' · koristi namirnice koje ističu' : ''}</div></div><button class="link" data-a="ropen" data-id="${x.r.id}">Otvori</button></div>
    ${x.missing.length ? `<div class="chips">${x.missing.slice(0, 6).map(p => `<span class="chip">${esc(p.name)}</span>`).join('')}${x.missing.length > 6 ? '<span class="chip">…</span>' : ''}</div><button class="btn s" style="padding:10px;font-size:14px" data-a="cookmiss" data-id="${x.r.id}">＋ Dodaj nedostajuće u kupovinu</button>` : `<div class="chips"><span class="chip">✓ Imaš sve</span></div>`}</div>`).join('') + (res.length > 8 && !ui.cookAll ? `<button class="btn s" data-a="cookall">Prikaži još (${res.length - 8})</button>` : '')}
  ${nothing ? '' : cookReadyHTML()}
  ${nothing ? '' : `<div class="sec">Iz „Otkrij“ (${filterNote()})</div><div id="cookdisc"><div class="spin">Tražim prijedloge…</div></div>`}`;
}

/* ---------- „šta mogu skuhati“ i iz Otkrij (engleski nazivi) ---------- */
const BS_EN = [['^mlijek|^mlek','milk'],['^jaj','egg'],['^pilec|^pilet|^pile','chicken'],['^puret|^curic','turkey'],['^svinjet|^svinj','pork'],['^losos','salmon'],['^tunj','tuna'],['^skus|^riba|^ribe|^ribu','fish'],['^skamp|^kozic','prawn'],['^riz','rice'],['^tjesten|^makaron|^pasta','pasta'],['^spaget','spaghetti'],['^krompir|^krumpir','potato'],['^luk','onion'],['^cesnjak|^cesnja','garlic'],['^paradajz|^rajcic','tomato'],['^paprik','pepper'],['^mrkv','carrot'],['^brokul','broccoli'],['^spanac|^spinat','spinach'],['^tikvic','zucchini'],['^patlidz','eggplant'],['^gljiv|^sampinjon','mushroom'],['^krastavac|^krastavc','cucumber'],['^salat','lettuce'],['^kupus','cabbage'],['^limun','lemon'],['^narand|^pomorand','orange'],['^jabuk','apple'],['^banan','banana'],['^jagod','strawberries'],['^borovnic','blueberries'],['^malin','raspberries'],['^avokad','avocado'],['^sir(a|u|om|e)?$','cheese'],['^mozarel','mozzarella'],['^parmez','parmesan'],['^feta','feta'],['^jogurt','yogurt'],['^vrhnje|^pavlak|^slag','cream'],['^maslac|^puter','butter'],['^ulje|^ulja','oil'],['^maslin','olive'],['^brasn','flour'],['^secer','sugar'],['^sol(i)?$','salt'],['^papar','pepper'],['^med(a|u)?$','honey'],['^cokolad','chocolate'],['^kakao','cocoa'],['^orah|^orasi','walnut'],['^badem','almond'],['^grah','beans'],['^lec','lentils'],['^slanutak','chickpeas'],['^kukuruz','sweetcorn'],['^grasak','peas'],['^kruh|^hljeb|^hleb','bread'],['^tortilj','tortilla'],['^sunk','ham'],['^slanin','bacon'],['^kobasic','sausage'],['^tikva','pumpkin'],['^celer','celery'],['^persun','parsley'],['^bosiljak','basil'],['^origano','oregano'],['^cimet','cinnamon'],['^vanil','vanilla'],['^kvasac','yeast'],['^kikiriki','peanut'],['^zob','oats'],['^kafa|^kava','coffee']];
const STOP_EN = new Set('fresh large small chopped sliced diced ground finely cut into pieces the and for with whole minced shredded grated peeled boiled cooked dried frozen extra virgin plain optional'.split(' '));
const SYN_EN = {courgette:'zucchini', aubergine:'eggplant', shrimp:'prawn', prawns:'prawn', cilantro:'coriander', scallion:'onion', capsicum:'pepper'};
function stemsEN(s) {
  return String(s).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !STOP_EN.has(w))
    .map(w => { w = /oes$/.test(w) ? w.slice(0, -2) : (/[^s]s$/.test(w) ? w.slice(0, -1) : w); return SYN_EN[w] || w; });
}
async function toEN(name) {
  const toks = String(name).toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').split(/[^a-z]+/).filter(w => w.length >= 2 && !STOP.has(w)), out = [];
  for (const t of toks) {
    const d = BS_EN.find(([re]) => new RegExp(re).test(t));
    if (d) { out.push(d[1]); continue; }
    if (t.length < 4) continue;
    if (S.tr[t] !== undefined) { if (S.tr[t]) out.push(S.tr[t]); continue; }
    if (ui.trN < 6) { ui.trN++; try { const en = (await mm(t, 'bs|en')).toLowerCase().replace(/[^a-z ]/g, '').trim(); S.tr[t] = en; save(); if (en) out.push(en); } catch {} }
  }
  return out;
}
async function fillCookDisc() {
  const box = () => $('#cookdisc'); if (!box()) return;
  const fail = () => { if (box()) box().innerHTML = `<div class="empty">Ne mogu učitati prijedloge (slaba mreža?).<br><button class="btn s" data-a="retry">↻ Pokušaj ponovo</button></div>`; };
  try {
    ui.trN = 0; const soon = new Set(expiring().map(i => i.id)), stockEN = [];
    for (const i of S.stock) for (const w of await toEN(i.name)) stockEN.push([w, soon.has(i.id)]);
    for (const x of ui.extra) for (const w of await toEN(x)) stockEN.push([w, false]);
    const pantryEN = new Set(['water', 'salt', 'pepper', 'oil']);
    const GEN = new Set(['salt', 'oil', 'sugar', 'water', 'pepper', 'flour', 'butter']), keys = [];
    [...stockEN].sort((a, b) => b[1] - a[1]).forEach(([w]) => { if (!GEN.has(w) && !keys.includes(w) && keys.length < 5) keys.push(w); });
    if (!box()) return;
    if (!keys.length) { box().innerHTML = '<div class="empty">Nema namirnica za pretragu (osnovne stvari poput soli i ulja preskačem).</div>'; return; }
    await ensureBlocked(); const counts = new Map(); let okReq = 0;
    await Promise.all(keys.map(async k => { try { const r = await getJSON(API + 'filter.php?i=' + encodeURIComponent(k.replace(/ /g, '_')), 1); okReq++; (r.meals || []).forEach(m => { if (okMeal(m.idMeal, m.strMeal)) counts.set(m.idMeal, (counts.get(m.idMeal) || 0) + 1); }); } catch {} }));
    if (!okReq) return fail();
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]);
    if (!top.length) { if (box()) box().innerHTML = '<div class="empty">Nema prijedloga iz „Otkrij“ za ove namirnice.</div>'; return; }
    const meals = (await Promise.all(top.map(async id => { try { return cache['m:' + id] = cache['m:' + id] || (await getJSON(API + 'lookup.php?i=' + id, 1)).meals[0]; } catch { return null; } }))).filter(Boolean);
    const have = new Map(); stockEN.forEach(([w, ex]) => stemsEN(w).forEach(s => have.set(s, ex || have.get(s) || false)));
    const res = meals.map(m => {
      const names = []; for (let i = 1; i <= 20; i++) { const n = (m['strIngredient' + i] || '').trim(); if (n) names.push(n); }
      if (hasBV(names) || badText(m.strMeal)) return null;
      let ok = 0, real = 0, exp = 0; const missing = [];
      names.forEach(n => { const st = stemsEN(n), hit = st.find(s => have.has(s)); if (hit) { ok++; real++; if (have.get(hit)) exp++; } else if (st.some(s => pantryEN.has(s))) ok++; else missing.push(n); });
      return {m, total:names.length, ok, real, exp, missing};
    }).filter(x => x && x.real > 0 && x.total).sort((a, b) => ((b.exp > 0) - (a.exp > 0)) || (b.ok / b.total - a.ok / a.total) || a.missing.length - b.missing.length).slice(0, 10);
    ui.cookDisc = res; if (!box()) return;
    box().innerHTML = res.length ? res.map(x => `<div class="item" style="display:block"><div class="row"><div style="width:48px;height:48px;border-radius:10px;background:var(--raised) center/cover;flex:none;background-image:url('${esc(x.m.strMealThumb)}/preview')"></div><div class="sp"><b>${esc(x.m.strMeal)}</b><div class="muted" style="font-size:12px">Imaš ${x.ok} od ${x.total} sastojaka${x.exp ? ' · koristi namirnice koje ističu' : ''}</div></div><button class="link" data-a="dopen" data-id="${x.m.idMeal}">Otvori</button></div>
      ${x.missing.length ? `<div class="chips">${x.missing.slice(0, 6).map(n => `<span class="chip">${esc(n)}</span>`).join('')}${x.missing.length > 6 ? '<span class="chip">…</span>' : ''}</div><button class="btn s" style="padding:10px;font-size:14px" data-a="cdmiss" data-id="${x.m.idMeal}">＋ Dodaj nedostajuće u kupovinu (prevedeno)</button>` : `<div class="chips"><span class="chip">✓ Imaš sve</span></div>`}</div>`).join('') : '<div class="empty">Nema dovoljno poklapanja u „Otkrij“.</div>';
  } catch { fail(); }
}

/* ---------- povuci za osvježavanje ---------- */
async function hardRefresh() {
  toast('Osvježavam…');
  try { await flush(); } catch {}
  if (!navigator.onLine) { toast('Nema interneta, osvježavanje nije moguće'); return; }
  try { Object.keys(localStorage).filter(k => k.startsWith('c:')).forEach(k => localStorage.removeItem(k)); if (ui.cat === 'NOVO' && ui.tab === 'discover') { const c = await DB.get('novo'); if (c) await DB.set('novo', {...c, t:0}); } } catch {}
  saveDraft(); // nova verzija se prvo cijela skine, pa tek onda zamijeni staru (na slaboj mreži ostaje stara)
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) { await reg.update(); const w = reg.installing || reg.waiting; if (w) await new Promise(ok => { w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }); setTimeout(ok, 15000); }); }
  } catch {}
  location.reload();
}
(function () {
  let y0 = 0, pull = 0, on = false; const ind = document.createElement('div'); ind.id = 'ptr'; document.body.appendChild(ind);
  const blocked = () => !$('#modal').hidden || ui.view === 'edit' || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  document.addEventListener('touchstart', e => { if (window.scrollY > 0 || blocked() || e.touches.length > 1) { on = false; return; } y0 = e.touches[0].clientY; on = true; pull = 0; }, {passive:true});
  document.addEventListener('touchmove', e => {
    if (!on) return; const dy = e.touches[0].clientY - y0;
    if (dy <= 0 || window.scrollY > 0) { pull = 0; ind.style.opacity = 0; return; }
    pull = Math.min(dy, 150); ind.style.opacity = Math.min(1, pull / 70); ind.style.marginTop = Math.min(pull * .4, 50) + 'px';
    ind.textContent = pull >= 80 ? '↻ Pusti za osvježavanje' : '↓ Povuci za osvježavanje';
  }, {passive:true});
  document.addEventListener('touchend', () => { if (!on) return; on = false; const go = pull >= 80; ind.style.opacity = 0; ind.style.marginTop = '0'; pull = 0; if (go) hardRefresh(); }, {passive:true});
})();

/* ---------- oštrije slike za recepte spremljene iz Otkrij ---------- */
async function upgradeImages() {
  const list = S.recipes.filter(r => r.mid && !String(r.mid).startsWith('dj:'));
  if (!list.length) { toast('Nema recepata spremljenih iz Otkrij'); return; }
  if (!await ask('Preuzeti oštrije slike?', `Mijenjaju se slike na receptima spremljenim iz Otkrij (${list.length}), i one koje si na njima ručno promijenio.`, {ok:'Zamijeni slike'})) return;
  let n = 0;
  for (let k = 0; k < list.length; k++) {
    const r = list[k], mid = String(r.mid); let url = '';
    toast(`Slike: ${k + 1} od ${list.length}`);
    try {
      if (mid.startsWith('bal:')) url = (BALKAN.find(b => b.title === r.title) || BALKAN[+mid.slice(4)] || {}).img;
      else if (mid.startsWith('pop:')) url = (POPULAR[+mid.slice(4)] || {}).img;
      else if (/^\d+$/.test(mid)) url = (((await getJSON(API + 'lookup.php?i=' + mid, 1)).meals || [])[0] || {}).strMealThumb;
    } catch {}
    if (!url) continue;
    const d = await localize(url);
    if (d && d.startsWith('data:')) { r.img = d; n++; save(); }
  }
  render(); toast(`Gotovo, zamijenjeno slika: ${n} od ${list.length}`);
}

/* ---------- događaji ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-a]'); if (!t) { if (e.target.id === 'modal') closeModal(); return; }
  const a = t.dataset.a, id = t.dataset.id;
  if (t.closest('#drawer')) closeDrawer();
  switch (a) {
    case 'menu': openDrawer(); break;
    case 'menuclose': break;
    case 'qr': qrSheet(); break;
    case 'sloc': ui.loc = id; render(); break;
    case 'joinno': ui.join = null; closeModal(); break;
    case 'joinok': {
      const o = ui.join; if (!o) break; ui.join = null; closeModal();
      SY = {url:o.u.replace(/\/+$/, ''), key:o.k, code:o.c, dirty:hasData(S)};
      await DB.del('syncbase'); await DB.set('sync', SY); toast('Povezujem…'); await syncNow(); if (syOn()) toast('Telefon je povezan'); break; }
    case 'tab': if (id === 'stock' && ui.tab !== 'stock') openDoor(); ui.tab = id; ui.view = null; render(true); break;
    case 'back': goBack(); break;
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
    case 'addmenu': modal(`<h3>Novi recept</h3><button class="btn" style="margin-top:0" data-a="new">✍️ Napiši svoj recept</button><button class="btn s" data-a="linkask">🔗 Uvezi s linka</button><button class="btn s" data-a="pastask">📋 Zalijepi recept (Viber, Instagram…)</button>${RCI}`); break;
    case 'linkask': modal(`<h3>Uvezi s linka</h3><form id="linkform"><input id="linkin" aria-label="Link recepta" type="url" inputmode="url" placeholder="https://…" autocomplete="off"><button class="btn">Uvezi</button></form><p class="muted" style="font-size:12px;line-height:1.45">Radi s većinom sajtova s receptima. Mjere se pretvore u grame, a engleski sastojci na bosanski. Ako sajt ne da čitanje direktno, link se šalje besplatnoj usluzi Jina Reader. Nakon uvoza možeš sve urediti i prevesti.</p>`); break;
    case 'new': closeModal(); ui.draft = newDraft(); go('edit'); break;
    case 'edit': ui.draft = fullRecipe(recipe(id)); go('edit'); break;
    case 'mode': readForm(); ui.draft.mode = id; render(); break;
    case 'dshape': readForm(); ui.draft.pan.shape = id; render(); break;
    case 'tag': { readForm(); const g = ui.draft.tags, i = g.indexOf(id); i >= 0 ? g.splice(i, 1) : g.push(id); render(); break; }
    case 'newtag': { readForm(); const v = await ask('Nova oznaka', '', {input:'Naziv oznake', ok:'Dodaj'}); if (v) { if (!ui.draft.tags.includes(v)) ui.draft.tags.push(v); render(); } break; }
    case 'cancel': {
      readForm(); const d = ui.draft, r = recipe(d.id), blank = hsh({...newDraft(), id:d.id});
      if (hsh(d) !== (r ? hsh(fullRecipe(r)) : blank) && !await ask('Odbaciti izmjene?', 'Ono što si upisao u ovaj recept nije spremljeno.', {ok:'Odbaci', no:'Nastavi uređivati', danger:true})) break;
      DB.del('draft').catch(() => {}); ui.view = r ? 'recipe' : null; ui.id = d.id; render(true); break; }
    case 'draftok': ui.draft = ui.oldDraft; closeModal(); go('edit'); break;
    case 'draftno': DB.del('draft').catch(() => {}); closeModal(); break;
    case 'save': {
      readForm(); const d = ui.draft;
      if (!d.title.trim()) { toast('Upiši naziv recepta'); break; }
      d.title = d.title.trim(); const i = S.recipes.findIndex(r => r.id === d.id);
      i >= 0 ? S.recipes[i] = d : S.recipes.unshift(d); save(); DB.del('draft').catch(() => {}); go('recipe', d.id); break; }
    case 'del': {
      const r = recipe(id); if (!r) break;
      if (!await ask('Obrisati recept?', `„${r.title}“ se briše iz recepata i iz plana ishrane.`, {ok:'Obriši', danger:true})) break;
      const at = S.recipes.indexOf(r), was = []; S.recipes = S.recipes.filter(x => x !== r);
      Object.values(S.plan).forEach(day => Object.keys(day).forEach(s => { const e = planEntry(day[s]); if (e && e.id === id) { was.push([day, s, day[s]]); delete day[s]; } }));
      save(); goBack(); undoToast('Recept je obrisan', () => { S.recipes.splice(at, 0, r); was.forEach(([d, s, v]) => { d[s] = v; }); }); break; }
    case 'findimg': readForm(); imgPicker(ui.draft.title); break;
    case 'pickimg': { const u = t.dataset.u; closeModal(); toast('Spremam sliku…'); ui.draft.img = await localize(u); render(); break; }
    case 'tshop': { const i = S.shop.find(x => x.id === id); if (!i) break; i.done = !i.done; save(); render(); break; }
    case 'cyc': { const i = S.shop.find(x => x.id === id);
      if (!i) break; modal(`<h3>Uredi stavku</h3><form id="ieform" data-id="${i.id}"><div class="field"><label for="ie-name">Naziv i količina</label><input id="ie-name" value="${esc(shopText(i))}" autocomplete="off"></div><button class="btn">Spremi</button></form><div class="sec">Odjeljak u trgovini</div>` + AISLES.map(([k, e, n]) => `<button class="item" data-a="setai" data-id="${i.id}" data-k="${k}"><span>${e}</span><span class="tx">${n}</span>${(i.aisle || 'other') === k ? '<span class="pill ok">✓</span>' : ''}</button>`).join('') + '<p class="muted" style="font-size:12px;margin-top:6px">Aplikacija pamti izbor za sljedeći put.</p>'); break; }
    case 'setai': { const i = S.shop.find(x => x.id === id); if (i) { shopEdit(i, $('#ie-name') ? $('#ie-name').value : ''); i.aisle = t.dataset.k; learnAisle(i.name, i.aisle); save(); } closeModal(); render(); break; }
    case 'cleardone': { const old = S.shop; S.shop = S.shop.filter(i => !i.done); save(); render(); undoToast(`Obrisano kupljeno: ${old.length - S.shop.length}`, () => { S.shop = old; }); break; }
    case 'wk': ui.week += +id; render(); break;
    case 'wk0': ui.week = 0; render(true); break;
    case 'unslot': { const d = S.plan[t.dataset.k], s = t.dataset.s, old = d && d[s]; if (old) { delete d[s]; save(); closeModal(); render(); undoToast('Uklonjeno iz plana', () => { d[s] = old; }); } break; }
    case 'slotnew': pickSheet(t.dataset.k, t.dataset.s); break;
    case 'slopen': { const e = planEntry((S.plan[t.dataset.k] || {})[t.dataset.s]), r = e && recipe(e.id); closeModal(); if (!r) break; go('recipe', r.id); if (r.mode !== 'pan' && +r.servings) { ui.tg.n = Math.max(1, Math.round(r.servings * e.f)); render(); } break; }
    case 'sln': { const d = S.plan[t.dataset.k], e = planEntry(d && d[t.dataset.s]), r = e && recipe(e.id); if (!r) break; const n = Math.max(1, Math.round(r.servings * e.f) + +id); d[t.dataset.s] = {id:r.id, f:n / r.servings}; save(); slotSheet(t.dataset.k, t.dataset.s); render(); break; }
    case 'wsok': { const pick = [...document.querySelectorAll('.wsc:checked')].map(c => ui.ws[+c.dataset.k]); if (!pick.length) { toast('Ništa nije označeno'); break; }
      pick.forEach(i => { addToShop([{p:{name:i.name, qty:i.qty, unit:i.unit}, f:1}], i.from[0]); const x = S.shop.find(y => !y.done && y.unit === i.unit && (y.qty == null) === (i.qty == null) && sameItem(y.name, i.name)); if (x) x.from = [...new Set([...(x.from || []), ...i.from])]; });
      save(); closeModal(); render(); toast(`Dodano na listu: ${pick.length}`); break; }
    case 'cm': ui.step = 0; ui.view = 'cookmode'; render(true); wakeSet(true); break;
    case 'cmgo': ui.step = (ui.step || 0) + +id; render(true); break;
    case 'cmings': { const r = recipe(ui.id), f = factor(r); modal(`<h3>Sastojci</h3><ul class="cmi">${lines(r).map(x => isHead(x) ? `<li class="sec">${esc(headText(x))}</li>` : `<li>${esc(lineText(parseLine(x), f))}</li>`).join('')}</ul><button class="btn s" data-a="closem">Zatvori</button>`); break; }
    case 'useok': { const old = JSON.parse(JSON.stringify(S.stock)); let n = 0;
      document.querySelectorAll('.usec:checked').forEach(c => { const o = ui.use[+c.dataset.k], it = o && S.stock.find(x => x.id === o.it.id); if (!it) return; n++; const left = o.odd && !o.q ? 0 : it.q - o.q; if (left > 1e-6) it.q = Math.round(left * 1000) / 1000; else S.stock = S.stock.filter(x => x !== it); });
      closeModal(); if (!n) break; save(); render(); undoToast(`Skinuto iz zaliha: ${n}`, () => { S.stock = old; }); break; }
    case 'rcopy': { const r = recipe(id), c = {...JSON.parse(JSON.stringify(r)), id:uid(), title:r.title + ' (kopija)', cooked:[], rating:0}; delete c.mid; S.recipes.unshift(c); save(); ui.draft = fullRecipe(c); go('edit'); toast('Napravljena je kopija, izmijeni šta želiš'); break; }
    case 'sort': modal(`<h3>Redoslijed recepata</h3>${SORTS.map(([k, n]) => `<button class="item" data-a="sortset" data-id="${k}"><span class="tx sp">${n}</span>${(S.prefs.sort || 'new') === k ? '<span class="pill ok">✓</span>' : ''}</button>`).join('')}`); break;
    case 'sortset': S.prefs.sort = id; save(); closeModal(); render(); break;
    case 'qdisc': ui.dq = ui.q.trim(); ui.cat = 'SEARCH'; ui.tab = 'discover'; ui.view = null; render(true); break;
    case 'slot': {
      if (!S.recipes.length) { toast('Prvo dodaj neki recept'); break; }
      slotSheet(t.dataset.k, t.dataset.s);
      break; }
    case 'setslot': (S.plan[t.dataset.k] = S.plan[t.dataset.k] || {})[t.dataset.s] = {id, f:1}; save(); closeModal(); render(); break;
    case 'toplan': {
      modal(`<h3>Dodaj u plan</h3><div class="field"><label>Dan</label><select id="pd">${Array.from({length:14}, (_, i) => { const d = todayD(); d.setDate(d.getDate() + i); return `<option value="${dkey(d)}">${i === 0 ? 'Danas' : i === 1 ? 'Sutra' : DAYS[(d.getDay() + 6) % 7]} (${d.getDate()}.${d.getMonth()+1}.)</option>`; }).join('')}</select></div>
        <div class="field"><label>Obrok</label><select id="ps">${SLOTS.map(([k, n]) => `<option value="${k}" ${k === (new Date().getHours() < 10 ? 'b' : new Date().getHours() < 14 ? 'l' : 'd') ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <button class="btn" data-a="planok" data-id="${id}">Dodaj</button>`);
      break; }
    case 'planok': { const k = $('#pd').value, s = $('#ps').value, day = S.plan[k] = S.plan[k] || {}, old = planEntry(day[s]) && recipe(planEntry(day[s]).id);
      day[s] = {id, f:factor(recipe(id))}; save(); closeModal(); toast(old && old.id !== id ? `Dodano u plan umjesto: ${old.title}` : 'Dodano u plan'); break; }
    case 'weekshop': {
      weekShop(); break; }
    case 'cat': ui.cat = id; ui.dq = ''; render(); break;
    case 'dclear': ui.dq = ''; ui.cat = 'POP'; render(); break;
    case 'bopen': { const b = BALKAN[+id]; ui.dm = {id:'bal:' + id, title:b.title, img:b.img, cat:'Balkan', area:b.area, ingredients:b.ingredients, steps:b.steps, rec:{time:String(b.time), servings:String(b.servings), mode:'servings', tags:['Balkan'], src:'Balkan · foto: Wikimedia Commons', url:b.page}}; go('dmeal'); break; }
    case 'djopen': { const r = cache['dj:' + id]; if (!r) { toast('Otvori listu ponovo'); break; }
      ui.dm = {id:'dj:' + id, title:r.name, img:r.image, cat:r.cuisine || 'Svijet', area:'', en:true, ingredients:(r.ingredients || []).join('\n'), steps:(r.instructions || []).join('\n'),
        rec:{time:String((r.prepTimeMinutes || 0) + (r.cookTimeMinutes || 0) || ''), servings:String(r.servings || ''), mode:'servings', tags:[r.cuisine].concat(r.mealType || []).filter(Boolean), nut:{kcal:String(r.caloriesPerServing || ''), p:'', c:'', f:''}, src:'DummyJSON'}}; go('dmeal'); break; }
    case 'retry': ui.view ? render() : render(); break;
    case 'dopen': {
      ui.dm = null; go('dmeal');
      try {
        const m = (cache['m:' + id] = cache['m:' + id] || (await getJSON(API + 'lookup.php?i=' + id)).meals[0]);
        const ing = []; for (let i = 1; i <= 20; i++) { const n = (m['strIngredient' + i] || '').trim(); if (n) ing.push(((m['strMeasure' + i] || '').trim() + ' ' + n).trim()); }
        if (hasBV(ing) || badText(m.strMeal)) { (ui.hide = ui.hide || new Set()).add(m.idMeal); toast('Ovaj recept sadrži meso koje si isključio, pa je sakriven'); ui.view = null; ui.dm = null; render(); break; }
        ui.dm = {id:m.idMeal, en:true, title:m.strMeal, img:m.strMealThumb, cat:m.strCategory, area:m.strArea, ingredients:ing.join('\n'), steps:(m.strInstructions || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).join('\n')};
        if (ui.view === 'dmeal') render();
      } catch { toast('Ne mogu učitati recept'); ui.view = null; render(); }
      break; }
    case 'dsave': {
      const m = ui.dm; if (!m || ui.saving) break; ui.saving = true; toast('Spremam…'); const im = await localize(m.img);
      S.recipes.unshift({...newDraft(), id:uid(), mid:m.id, title:m.title, img:im, ingredients:!m.en ? m.ingredients : t.dataset.tr ? metricize(m.ingredients) : bsLines(m.ingredients), steps:metricText(m.steps), src:'TheMealDB', tags:[m.cat], ...(m.rec || {})});
      ui.saving = false; save();
      if (t.dataset.tr) { ui.draft = fullRecipe(S.recipes[0]); go('edit'); setTimeout(() => { const b = $('[data-a=translate]'); if (b) b.click(); }, 150); }
      else { render(); toast('Spremljeno u tvoje recepte'); }
      break; }
    case 'timer': startTimer(+t.dataset.min, t.dataset.l); break;
    case 'tx': ui.timers = ui.timers.filter(x => x.id !== id); timersSave(); drawTimers(); break;
    case 'settings': settingsSheet(); break;
    case 'export': exportData(); break;
    case 'imgup': upgradeImages(); break;
    case 'popen': { const m = POPULAR[+id]; ui.dm = {id:'pop:' + id, title:m.title, img:m.img, cat:m.cat, area:m.area, ingredients:m.ingredients, steps:m.steps, rec:m.rec}; go('dmeal'); break; }
    case 'rate': { const r = recipe(ui.id); r.rating = r.rating === +id ? 0 : +id; save(); render(); break; }
    case 'cooked': { const r = recipe(id); r.cooked = r.cooked || []; if (r.cooked[r.cooked.length - 1] !== dkey(new Date())) r.cooked.push(dkey(new Date())); save(); if (ui.view === 'cookmode') goBack(); else render(); cookedSheet(r); break; }
    case 'print': window.print(); break;
    case 'rand': randSheet(); break;
    case 'ropen': closeModal(); go('recipe', id); break;
    case 'shareshop': shareShop(); break;
    case 'copyweek': { const n = applyDays(weekEntries(ui.week - 1), false); render(); toast(n ? `Kopirano: ${n}` : 'Prošla sedmica je prazna ili je ova već popunjena'); break; }
    case 'tpl': tplSheet(); break;
    case 'tplsave': { if (!weekEntries(ui.week).some(d => Object.keys(d).length)) { toast('Ova sedmica je prazna, nema šta sačuvati'); break; } const n = await ask('Novi predložak', 'Sprema obroke iz sedmice koju gledaš.', {input:'Naziv', ok:'Spremi'}); if (n) { S.templates.push({id:uid(), name:n, days:weekEntries(ui.week)}); save(); tplSheet(); } break; }
    case 'tplapply': { const tp = S.templates.find(x => x.id === id); const n = applyDays(tp.days, true); closeModal(); render(); toast(`Primijenjeno: ${n}`); break; }
    case 'tpldel': { const old = S.templates; S.templates = old.filter(x => x.id !== id); save(); tplSheet(); undoToast('Predložak je obrisan', () => { S.templates = old; if (!$('#modal').hidden) tplSheet(); }); break; }
    case 'tgl': if (id === 'beef') S.prefs.beef = !showBeef(); else S.prefs.pork = !showPork(); ui.hide = null; if (ui.cat === 'BEEF' && !showBeef()) ui.cat = 'POP'; save(); settingsSheet(); render(); break;
    case 'theme': S.prefs.theme = id; save(); settingsSheet(); render(); break;
    case 'fs': S.prefs.fs = id; save(); settingsSheet(); render(); break;
    case 'translate': {
      if (ui.translating) break; readForm(); const d = ui.draft;
      if (!d.title.trim() && !d.ingredients.trim() && !d.steps.trim()) { toast('Prvo upiši ili uvezi recept'); break; }
      ui.translating = true; toast('Prevodim… (par sekundi)');
      try {
        const il = d.ingredients.split('\n').filter(x => x.trim()), sl = d.steps.split('\n').filter(x => x.trim());
        const [tt] = d.title.trim() ? await translateLines([d.title.trim()]) : [''];
        const ti = il.map(l => bsLine(l) || (/[čćžšđ]/i.test(l) ? l : null)), un = il.filter((_, i) => !ti[i]); // rječnik u aplikaciji, ostatak usluga
        if (un.length) { const tu = await translateLines(un.map(metricLine)); ti.forEach((x, i) => { if (!x) ti[i] = tu.shift(); }); }
        const ts = sl.length ? await translateLines(sl) : [];
        Object.assign(d, {title:tt || d.title, ingredients:ti.join('\n'), steps:ts.join('\n')});
        if (ui.view === 'edit') render(); toast('Prevedeno – provjeri količine');
      } catch { toast('Prevođenje nije uspjelo (dnevni limit usluge ili nema interneta)'); }
      ui.translating = false; break; }
    case 'cdmiss': { const x = (ui.cookDisc || []).find(y => y.m.idMeal === id); if (!x) break;
      toast('Prevodim nazive…'); let names = x.missing.map(bsLine); try { const un = x.missing.filter((_, i) => !names[i]); if (un.length) { const tu = await translateLines(un, 'en|bs'); names = names.map(v => v || tu.shift()); } } catch { names = names.map((v, i) => v || x.missing[i]); }
      const n = addToShop(names.map(nm => ({p:parseLine(nm), f:1})), x.m.strMeal); toast(`Dodano u kupovinu: ${n}`); break; }
    case 'cooksoon': ui.tab = 'stock'; go('cook'); break;
    case 'cook': go('cook'); break;
    case 'cookall': ui.cookAll = true; render(); break;
    case 'stockback': ui.view = null; render(true); break;
    case 'cxdel': ui.extra.splice(+id, 1); render(); break;
    case 'cookmiss': { const x = cookResults().find(y => y.r.id === id); if (x) { const n = addToShop(x.missing.map(p => ({p, f:1})), x.r.title); toast(`Dodano u kupovinu: ${n}`); } break; }
    case 'sedit': { const it = S.stock.find(x => x.id === id); if (!it) break;
      modal(`<h3>${esc(it.name)}</h3><div class="field"><label for="se-name">Naziv</label><input id="se-name" value="${esc(it.name)}"></div><div class="field"><label for="se-qty">Količina</label><input id="se-qty" value="${esc(stockQty(it))}" placeholder="npr. 500 g"></div>
        <div class="field"><label for="se-type">Vrsta</label><select id="se-type">${AISLES.map(([k, e, n]) => `<option value="${k}" ${stockType(it) === k ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select></div>
        <div class="field"><label for="se-exp">Rok trajanja</label><input id="se-exp" type="date" value="${esc(it.exp || '')}"></div>
        <button class="btn" data-a="ssave" data-id="${it.id}">Spremi</button>${['home', 'hygiene', 'pets', 'baby', 'produce'].includes(stockType(it)) ? '' : openBox(it)}<button class="btn s" data-a="sdel" data-id="${it.id}">✔ Potrošeno (ukloni)</button>`); break; }
    case 'ssave': { const it = S.stock.find(x => x.id === id), qv = $('#se-qty').value.trim();
      const was = stockType(it); it.name = $('#se-name').value.trim() || it.name; it.exp = $('#se-exp').value; it.aisle = $('#se-type').value; if (it.aisle !== was) learnAisle(it.name, it.aisle);
      if (!qv) { it.q = null; it.u = ''; } else { const p = parseLine(qv + ' x'); if (p.qty != null) { const b = toBase(p, 1); it.q = b.q; it.u = b.u; } }
      save(); closeModal(); render(); break; }
    case 'sdel': { const it = S.stock.find(x => x.id === id); if (!it) { closeModal(); break; }
      S.stock = S.stock.filter(x => x.id !== id); save(); render(); ui.gone = it;
      modal(`<h3>Uklonjeno iz zaliha</h3><div class="field"><label for="rebuy">Dodati na listu za kupovinu?</label><input id="rebuy" value="${esc([stockQty(it), it.name].filter(Boolean).join(' '))}" autocomplete="off"></div>
        <button class="btn" data-a="rebuy">🛒 Dodaj na listu</button><button class="btn s" data-a="norebuy">Ne treba</button><button class="link" data-a="ungone">Vrati u zalihe</button>`); break; }
    case 'sadd': modal(`<h3>Dodaj u zalihe</h3><form id="sform"><div class="field"><label for="sname">Namirnica i količina</label><input id="sname" placeholder="npr. 2 l mlijeka" autocomplete="off"></div>
        <div class="field"><label for="sexp">Rok trajanja</label><select id="sexp">${EXPOPT.map(([d, l]) => `<option value="${d}">${l}</option>`).join('')}</select></div><button class="btn">＋ Dodaj</button></form><button class="btn s" data-a="closem">Gotovo</button>`); $('#sname').focus(); break;
    case 'closem': closeModal(); break;
    case 'voice': voiceSheet(); break;
    case 'vmic': if (ST.rec) micDone(); else if (!ownMic()) voiceListen(); else if (asrFlag() === '1') micStart(); else voiceOffer(); break;
    case 'vget': asrGet(); break;
    case 'vundo': voiceUndo(); break;
    case 'vyes': voiceYes(+t.dataset.k, id); render(); voiceOut(ui.vout); break;
    case 'vleft': { const x = (ui.vout || [])[+t.dataset.k]; if (x) { x.ask = [id]; voiceOut(ui.vout); const f = $('.vleft input'); if (f) f.focus(); } break; }
    case 'valt': voicePickAlt(+t.dataset.k, t.dataset.n); break;
    case 'vcook': closeModal(); go('cook'); break;
    case 'vdisc': closeModal(); ui.dq = t.dataset.n; ui.cat = 'SEARCH'; ui.tab = 'discover'; ui.view = null; render(true); break;
    case 'vall': voiceAll(); render(); voiceOut(ui.vout); break;
    case 'vno': { const l = (ui.vout || []).filter((x, k) => k !== +t.dataset.k); voiceOut(l.length ? l : [{t:'U redu, ništa nije izbrisano.'}]); break; }
    case 'vlist': { if (!ui.vsnap) voiceSnap(); addToShop([{p:parseLine(t.dataset.n), f:1}], ''); render(); const l = ui.vout || [], k = l.findIndex(x => x.buy === t.dataset.n), y = {t:(k >= 0 && /^✓/.test(l[k].t) ? l[k].t + ', ' : '🛒 ') + `na listi za kupovinu: ${t.dataset.n}`, undo:true}; if (k >= 0) l[k] = y; else l.push(y); voiceOut(l); break; }
    case 'scan': scanSheet(); break;
    case 'scanskip': scanNext('Uperi kameru u sljedeći barkod.'); break;
    case 'ungone': if (ui.gone) { S.stock.push(ui.gone); ui.gone = null; save(); } closeModal(); render(); break;
    case 'norebuy': ui.gone = null; closeModal(); break;
    case 'rebuy': { const v = $('#rebuy').value.trim(), it = ui.gone; if (!v) { $('#rebuy').focus(); break; }
      const p = parseLine(v); addToShop([{p, f:1}], '');
      if (it && it.aisle && p.name.toLowerCase() === it.name.toLowerCase()) { S.shop.forEach(x => { if (!x.done && x.name.toLowerCase() === p.name.toLowerCase()) x.aisle = it.aisle; }); save(); }
      ui.gone = null; closeModal(); render(); toast(`Na listi za kupovinu: ${p.name}`); break; }
    case 'one2stock': { const i = S.shop.find(x => x.id === id); if (i) { moveToStock([i]); render(); toast(`U zalihama: ${i.name}`); } break; }
    case 'shop2stock': { const done = S.shop.filter(i => i.done); if (!done.length) break; moveToStock(done); render(); toast(`Prebačeno u zalihe: ${done.length} (rokovi su procjena, provjeri ih)`); break; }
    case 'sysql': try { await navigator.clipboard.writeText(SY_SQL); toast('SQL kopiran'); } catch { ask('Kopiraj SQL', '', {input:'Označi i kopiraj', value:SY_SQL, ok:'Gotovo'}); } break;
    case 'syon': {
      const url = $('#sy-url').value.trim().replace(/\/+$/, ''), key = $('#sy-key').value.trim(), code = $('#sy-code').value.trim();
      if (!/^https:\/\/.+/.test(url) || !key || code.length < 16) { syStatus('Upiši URL (https://…), ključ i kod (min. 16 znakova)'); break; }
      SY = {url, key, code, dirty:true}; await DB.del('syncbase'); await DB.set('sync', SY); await syncNow(); if (syOn()) settingsSheet(); break; }
    case 'synow': syncNow(); break;
    case 'syoff': if (await ask('Isključiti sinhronizaciju?', 'Podaci ostaju na ovom telefonu.', {ok:'Isključi'})) { SY = {}; await DB.set('sync', SY); await DB.del('syncbase'); } settingsSheet(); break;
    case 'symerge': closeModal(); try { await snapshot('prije spajanja'); const rem = await syPull(); S = syMerge(null, S, normalize(rem.data)); await flush(); render(); toast(await syPush(rem.updated_at) ? 'Podaci su spojeni' : 'Pokušaj ponovo'); } catch { toast('Spajanje nije uspjelo. Provjeri internet.'); } break;
    case 'symine': closeModal(); try { await syPush(); toast('Spremljeno u oblak'); } catch { toast('Slanje nije uspjelo. Provjeri internet.'); } break;
    case 'sytheirs': closeModal(); try { await snapshot('prije zamjene iz oblaka'); const rem = await syPull(); ui.view = null; await syTake(normalize(rem.data), rem.updated_at); toast('Uzeto iz oblaka'); } catch { toast('Preuzimanje nije uspjelo. Provjeri internet.'); } break;
    case 'snaps': snapSheet(); break;
    case 'errs': shareText('Greške', `Recepti v${APP_V}, ${navigator.userAgent}\n` + logGet().join('\n'), 'Zapis je kopiran'); break;
    case 'snapback': if (await ask('Vratiti ovu kopiju?', 'Sadašnje stanje se prije toga sačuva kao nova kopija, pa se možeš predomisliti.', {ok:'Vrati'})) {
      try { const o = await DB.get(id); if (!o) throw 0; await snapshot('prije vraćanja'); S = normalize(o); save(); await flush(); ui.view = null; render(true); toast('Kopija je vraćena'); } catch { toast('Kopija se ne može pročitati'); } } break;
    case 'askok': { const f = $('#askin'); askDone(f ? f.value.trim() : true); break; }
    default: if (Object.prototype.hasOwnProperty.call(ACT, a)) await ACT[a](id, t);
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'pq') { $('#plist').innerHTML = pickList(el.value); return; }
  if (el.id === 'q') { ui.q = el.value; $('#rgrid').innerHTML = recipeGrid(); }
  else if (el.id === 'vin') voiceTyped(el, e);
  else if (el.id === 'sq') { ui.sq = el.value; ui.loc = 'all'; $('#slist').innerHTML = stockList(); }
  else if (el.dataset.t && ui.tg) { ui.tg.pan[el.dataset.t] = el.value; refreshScale(false); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const id = e.target.id;
  if (id === 'askform') { const f = $('#askin'); askDone(f ? f.value.trim() : true); return; }
  if (id === 'shopform') { const v = $('#shopin').value.trim(); if (!v) return; const l = splitItems(v); addToShop(l.map(x => ({p:parseLine(x), f:1})), ''); $('#shopin').value = ''; render(); if (l.length > 1) toast(`Dodano na listu: ${l.length}`); $('#shopin').focus(); }
  if (id === 'ieform') { const i = S.shop.find(x => x.id === e.target.dataset.id); if (i) { shopEdit(i, $('#ie-name').value); save(); } closeModal(); render(); }
  if (id === 'dsearch') { ui.dq = $('#dq').value.trim(); ui.cat = ui.dq ? 'SEARCH' : 'POP'; render(); return; }
  if (id === 'sform') {
    const v = $('#sname').value.trim(); if (!v) return; const d = +$('#sexp').value;
    const pl = parseLine(v), bq = pl.qty != null ? toBase(pl, 1) : null; stockAdd(pl.name, bq ? bq.q : null, bq ? bq.u : '', d ? addDays(d) : '', aisleOf(pl.name)); save(); ui.sq = ''; render(); toast(`U zalihama: ${pl.name}`); $('#sname').value = ''; $('#sname').focus(); }
  if (id === 'codeform') { const c = $('#codein').value.replace(/\D/g, ''); if (!eanOk(c)) { scanMsg('Taj broj nije ispravan. Provjeri cifre ispod crtica (8 ili 13).'); return; } $('#codein').value = ''; onCode(c); }
  if (e.target.classList.contains('vleft')) {
    const k = +e.target.dataset.k, i = e.target.querySelector('input'), x = (ui.vout || [])[k], b = x && voiceAmount(i.value, voiceOdd1(x));
    if (b) { voiceLeft(k, b); render(); voiceOut(ui.vout); } else { toast('Upiši količinu, npr. 300 g ili 3'); i.focus(); } return; }
  if (id === 'vform') { const v = $('#vin').value.trim(); if (v) { voiceStop(); $('#vin').blur(); voiceFix(v); voiceRun(v); } }
  if (id === 'scanform') scanAdd(e.target.dataset.key);
  if (id === 'cform') {
    $('#cin').value.split(',').map(x => x.trim()).filter(Boolean).forEach(x => ui.extra.push(x)); render(); $('#cin').focus(); }
  if (id === 'imgform') { $('#imgres').innerHTML = '<div class="spin">Tražim…</div>'; runImgSearch($('#imgq').value); }
  if (id === 'linkform') {
    let u = $('#linkin').value.trim(); if (shareIn(u)) return; if (/^[\w-]+(\.[\w-]+)+\/\S+$/.test(u)) u = 'https://' + u; if (!/^https?:\/\//i.test(u)) { toast('Upiši cijeli link (https://…)'); return; }
    ACT.linkgo(u);
  }
});
document.addEventListener('change', async e => {
  if (e.target.classList.contains('vpick')) { const x = (ui.vout || [])[+e.target.dataset.k], it = S.stock.find(i => i.id === e.target.value); if (x && it) { x.ask = [it.id]; x.p = {name:it.name, qty:null}; x.guess = false; voiceOut(ui.vout); } return; }
  if (e.target.id === 'note') { const r = recipe(ui.id); if (r) { r.note = e.target.value; save(); } }
  if (e.target.id === 'file' && e.target.files[0]) {
    readForm(); try { ui.draft.img = await resizeBlob(e.target.files[0]); render(); } catch { toast('Slika se ne može učitati'); }
  }
  if (e.target.id === 'codefile' && e.target.files[0]) {
    const f = e.target.files[0]; e.target.value = ''; scanMsg('Čitam sliku…');
    try { const c = await readCode(await createImageBitmap(f)); if (c) onCode(c); else scanMsg('Na slici ne vidim barkod. Uslikaj ga bliže i ravno.'); } catch { scanMsg('Čitač se nije učitao. Upiši broj ispod crtica.'); }
  }
  if (e.target.id === 'impfile' && e.target.files[0]) {
    try {
      const o = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(o.recipes)) throw 0;
      if (!await ask('Vratiti podatke iz kopije?', `U kopiji je recepata: ${o.recipes.length}. Ona zamjenjuje sve što je sada u aplikaciji. Sadašnje stanje ostaje među automatskim kopijama.`, {ok:'Vrati kopiju'})) return;
      await snapshot('prije vraćanja'); S = normalize(o); save(); await flush(); ui.view = null; render(true); toast('Kopija je vraćena');
    } catch { toast('Ova datoteka nije kopija iz aplikacije Recepti'); }
  }
});

/* ---------- greške: aplikacija ih zapiše (samo na telefonu) i kaže da nešto nije uspjelo ---------- */
const logGet = () => { try { return JSON.parse(localStorage.getItem('err') || '[]'); } catch { return []; } };
function logErr(m) {
  try { const l = JSON.parse(localStorage.getItem('err') || '[]'); l.unshift(new Date().toISOString().slice(0, 16) + ' ' + String(m).slice(0, 300)); localStorage.setItem('err', JSON.stringify(l.slice(0, 15))); } catch {}
  if (Date.now() - (logErr.t || 0) > 4000) { logErr.t = Date.now(); toast('Nešto nije uspjelo. Pokušaj ponovo.'); }
}
addEventListener('error', e => { if (e.message && !/ResizeObserver|Script error/.test(e.message)) logErr(e.message + ' @' + (e.lineno || '')); });
addEventListener('unhandledrejection', e => { const r = e.reason; if (r && r.name !== 'AbortError') logErr((r.message || r) + ' ' + String(r.stack || '').split('\n')[1]); });

/* ---------- start ---------- */
(async function boot() {
  let s = null;
  try { s = await DB.get('state'); }
  catch { // podaci postoje, ali telefon ih trenutno ne daje: ne nastavljaj s praznom aplikacijom
    $('#main').innerHTML = `<div class="empty"><b>🧲</b>Telefon trenutno ne može otvoriti spremljene podatke.<br>Recepti nisu obrisani. Zatvori aplikaciju do kraja i otvori je ponovo.<br><button class="btn" onclick="location.reload()">Pokušaj ponovo</button></div>`; return;
  }
  if (!s) { try { const o = JSON.parse(localStorage.getItem('rcp') || 'null'); if (o) { s = o; } } catch {} }
  S = normalize(s);
  ui.ready = true;
  try { SY = (await DB.get('sync')) || {}; } catch {}
  await thumbLoad();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
  const tab0 = new URLSearchParams(location.search).get('tab'); if (TABS.includes(tab0)) ui.tab = tab0;
  render();
  timersLoad(); setTimeout(dailySnap, 5000); setTimeout(bkRemind, 9000);
  if (/^#povezi=/.test(location.hash)) checkJoin(); else if (checkShared()) syncNow(); else { const d = await DB.get('draft').catch(() => null); if (d && $('#modal').hidden) draftOffer(d); syncNow(); }
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    if (had) navigator.serviceWorker.addEventListener('message', m => { if (m.data === 'updated') actToast('Nova verzija je spremna.', 'Osvježi', async () => { saveDraft(); await flush(); location.reload(); }, 12000); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
