// Družina panovníka a sbírky (trofeje z lovu, svaté předměty).

// ---------- družina ----------
const RETINUE = {
  straz: { n: "Velitel osobní stráže", pay: 18, d: "zeslabuje atentáty, jedy i přepadení na cestách" },
  lekar: { n: "Osobní lékař", pay: 14, d: "vyšší naděje na uzdravení celého rodu" },
  kaplan: { n: "Dvorní kaplan", pay: 9, d: "přízeň papeže a zbožnost každý měsíc rostou" },
  lovci: { n: "Lovčí", pay: 7, d: "lepší úspěch na lovu a méně zranění" },
  kuchar: { n: "Kuchař a ochutnávač", pay: 9, d: "chrání před jedem, panovník se rychleji zotavuje" },
  vychovatel: { n: "Vychovatel", pay: 12, d: "děti rodu se učí rychleji" },
  pisar: { n: "Písař", pay: 8, d: "prestiž roste, kronika bude výmluvnější" },
  sasek: { n: "Šašek", pay: 6, d: "vazalové v sídle jsou veselejší a věrnější" },
};
const retQ = (s, r) => { const x = P(s).ret && P(s).ret[r]; return x ? x.q / 100 : 0; };
const retPay = x => Math.round(RETINUE[x.r].pay * (0.5 + x.q / 100));
function retCands(s, r) { s.retC = s.retC || {}; const o = s.retC[r]; if (!o || o.until <= s.turn) s.retC[r] = { until: s.turn + 12, l: [0, 1].map(() => ({ r, n: genName(s, pick(s, [P(s).cul, "de", "cz"]), "m"), q: rint(s, 30, 95) })) }; return s.retC[r].l; }
function hireRet(s, r, i) {
  const C = P(s), x = retCands(s, r)[i]; if (!RETINUE[r] || !x) return "Uchazeč už odešel."; C.ret = C.ret || {}; if (C.ret[r]) return "Místo je obsazené."; const c = retPay(x) * 3; if (!pay(s, s.player, c)) return `Nástupní odměna je ${c} zl.`;
  C.ret[r] = Object.assign({ since: s.turn }, x); s.retC[r] = null; log(s, `${x.n} vstoupil do družiny: ${RETINUE[r].n.toLowerCase()}.`, "panovnik", [s.player]); return null;
}
function fireRet(s, r) { const C = P(s); if (!C.ret || !C.ret[r]) return "Místo je volné."; log(s, `${C.ret[r].n} opustil družinu.`, "panovnik", [s.player]); C.ret[r] = null; return null; }
const retCost = s => sum(Object.values(P(s).ret || {}).filter(Boolean).map(retPay));
// štít panovníka proti ráně: vrací zmírněné poškození
const guardDmg = (s, d, poison) => Math.round(d * (1 - 0.6 * retQ(s, poison ? "kuchar" : "straz")));
function retinueTick(s) {
  const C = P(s), L = leaderOf(s, s.player); if (!C.alive || !C.ret || !L) return;
  s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 0.2 * retQ(s, "kaplan")); C.piety = (C.piety || 0) + 0.3 * retQ(s, "kaplan"); C.prestige += 0.35 * retQ(s, "pisar"); L.hp = Math.min(100, L.hp + retQ(s, "kuchar"));
  for (const c of officersIn(s, C.capital)) if (c.id !== L.id) c.loy = Math.min(100, c.loy + 0.35 * retQ(s, "sasek"));
  for (const [r, x] of Object.entries(C.ret)) {
    if (!x) continue; if (C.gold <= 0) { log(s, `${x.n} nedostal plat a odešel z družiny.`, "panovnik", [s.player]); C.ret[r] = null; continue; }
    if (x.q < 95 && chance(s, 0.03)) x.q++;
    if (s.turn - x.since > 12 && chance(s, 0.004) && !s.events.some(e => e.id === "_druzina")) s.events.push({ id: "_druzina", r, k: pick(s, ["plat", "zrada", "stari", "napad"]) });
  }
}

// ---------- sbírky ----------
Object.assign(PREY, { vlk: { n: "Vlk", pr: 7, risk: 0.09, hard: 0.28 }, rys: { n: "Rys", pr: 9, risk: 0.08, hard: 0.42 }, zubr: { n: "Zubr", pr: 18, risk: 0.22, hard: 0.48 }, tetrev: { n: "Tetřev", pr: 3, risk: 0, hard: 0.25 } });
const TROPHY = { sokol: ["Bažantí péra", "pero"], tetrev: ["Tetřeví vějíř", "vejir"], jelen: ["Jelení paroží", "parohy"], vlk: ["Vlčí kůže", "kuze"], rys: ["Rysí kožich", "kozesina"], kanec: ["Kančí kly", "kly"], zubr: ["Zubří roh", "roh"], medved: ["Medvědí kůže", "medved"] };
const HOLYITEMS = {
  olej: { n: "Olej z hrobu svatého Mikuláše", g: "olej", src: "z poutí a od kupců" }, prach: { n: "Hrst země ze Svaté země", g: "zeme", src: "Jeruzalém" }, triska: { n: "Tříska Svatého kříže", g: "kriz", src: "Jeruzalém" }, musle: { n: "Mušle svatého Jakuba", g: "musle", src: "Santiago" },
  klic: { n: "Požehnaný klíč svatého Petra", g: "klic", src: "Řím" }, prst: { n: "Kůstka svaté Ludmily", g: "kost", src: "objezd země a dary" }, zavoj: { n: "Cíp mariánského závoje", g: "zavoj", src: "od kupců" }, zvonek: { n: "Zvonek poustevníka Prokopa", g: "zvonek", src: "objezd země a dary" },
};
const HOLY_FROM = { rim: ["klic"], santiago: ["musle"], jeruzalem: ["prach", "triska"] };
const SETS = { trof: { n: "Trofeje z lovu", all: TROPHY, half: "prestiž +0,4 měsíčně", full: "prestiž +1 měsíčně a při lovu vazalové +2 věrnosti navíc" }, svate: { n: "Svaté předměty", all: HOLYITEMS, half: "přízeň papeže +0,15 měsíčně", full: "přízeň papeže +0,4 měsíčně a spokojenost v sídle +0,5" } };
const setOf = (s, k) => (P(s).coll && P(s).coll[k]) || {};
const setLv = (s, k) => { const n = Object.keys(setOf(s, k)).length, a = Object.keys(SETS[k].all).length; return n >= a ? 2 : n >= a / 2 ? 1 : 0; };
function addColl(s, k, id, info) {
  const C = P(s); C.coll = C.coll || {}; const X = C.coll[k] = C.coll[k] || {}, l0 = setLv(s, k), o = X[id]; const nm = k === "trof" ? TROPHY[id][0] : SETS[k].all[id].n;
  if (o) { if (k === "trof" && info > o.v) { o.v = info; o.y = s.year; return ` Nejlepší kus ve sbírce: ${nm} (${info} bodů).`; } return ""; }
  X[id] = { y: s.year, v: info || 0 }; if (setLv(s, k) > l0) { C.prestige += 20; log(s, `Sbírka „${SETS[k].n}“ je ${setLv(s, k) === 2 ? "úplná" : "z poloviny hotová"} (prestiž +20).`, "panovnik", [s.player]); } return ` Do sbírky přibylo: ${nm}.`;
}
function randHoly(s) { const f = Object.keys(HOLYITEMS).filter(k => !setOf(s, "svate")[k] && !["klic", "musle", "prach", "triska"].includes(k)); return f.length ? pick(s, f) : null; }
function collTick(s) {
  const C = P(s); if (!C.alive || !C.coll) return; C.prestige += [0, 0.4, 1][setLv(s, "trof")]; const l = setLv(s, "svate"); s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + [0, 0.15, 0.4][l]);
  if (l === 2 && s.provs[C.capital]) s.provs[C.capital].loy = Math.min(100, s.provs[C.capital].loy + 0.5);
}

// Umění: díla se objednávají u mistrů, nebo je přinesou události.
const ARTWORKS = {
  deska: { n: "Deskový obraz Madony", g: "obraz", cost: 260, m: 5 }, kodex: { n: "Iluminovaný kodex", g: "kniha", cost: 320, m: 8 }, socha: { n: "Kamenná socha světce", g: "socha", cost: 240, m: 6 }, vitraz: { n: "Vitráž do kaple", g: "vitraz", cost: 300, m: 6 },
  kalich: { n: "Zlatý kalich", g: "pohar", cost: 380, m: 4 }, tapiserie: { n: "Tkaná tapiserie", g: "tapiserie", cost: 280, m: 7 }, slonovina: { n: "Oltářík ze slonoviny", g: "oltarik", cost: 350, m: 7 }, freska: { n: "Nástěnná malba v síni", g: "freska", cost: 220, m: 5 },
};
for (const X of Object.values(ARTWORKS)) X.src = `objednávka za ${X.cost} zl`;
SETS.umeni = { n: "Umění", all: ARTWORKS, half: "prestiž +0,5 a učenost +0,3 měsíčně", full: "prestiž +1,2 a učenost +0,8 měsíčně, manželka má lepší náladu" };
const artMark = v => (v >= 85 ? "mistrovské dílo" : v >= 60 ? "krásná práce" : "poctivá práce");
function orderArt(s, k) { const C = P(s), X = ARTWORKS[k]; if (!X) return "Neznámé dílo."; if (C.art) return "Mistr už na jednom díle pracuje."; if (setOf(s, "umeni")[k]) return "Takové dílo už máš."; if (!pay(s, s.player, X.cost)) return `Dílo stojí ${X.cost} zl.`; C.art = { k, left: X.m }; log(s, `Mistr začal pracovat: ${X.n.toLowerCase()}.`, "panovnik", [s.player]); return null; }
function artTick(s) {
  const C = P(s); if (!C.alive) return; const l = setLv(s, "umeni"); C.prestige += [0, 0.5, 1.2][l]; if (C.res) C.res.pts += [0, 0.3, 0.8][l]; if (l === 2 && C.queen) C.queen.mood = Math.min(100, C.queen.mood + 0.4);
  if (C.art && --C.art.left <= 0) { const k = C.art.k, v = clamp(rint(s, 30, 100) + (C.queen && C.queen.ag === "umeni" ? 10 : 0), 30, 100); C.art = null; addColl(s, "umeni", k, v); C.prestige += Math.round(v / 10); log(s, `Dokončeno: ${ARTWORKS[k].n.toLowerCase()} (${artMark(v)}, prestiž +${Math.round(v / 10)}).`, "panovnik", [s.player]); }
}
