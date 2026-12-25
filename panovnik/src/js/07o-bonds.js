// Výchova dětí a paměť postav: přátelství, lásky a křivdy.

const evK = s => (s.opts && s.opts.ev) || 1; // jak časté jsou události

// ---------- paměť ----------
// Každá postava si pamatuje až osm věcí: { w: ke komu, k: druh, v: síla se znaménkem, y: rok, t: důvod }.
const BOND = { pratelstvi: "Přátelství", laska: "Láska", vdek: "Vděk", krivda: "Křivda", strach: "Strach" };
function remember(s, c, who, k, v, why) {
  if (!c || !who || c.id === who || c.st === "dead") return; c.mem = c.mem || []; const o = c.mem.find(m => m.w === who && m.k === k && m.t === why);
  if (o) { o.v = clamp(o.v + v / 2, -25, 25); o.y = s.year; } else c.mem.push({ w: who, k, v, y: s.year, t: why }); if (c.mem.length > 8) c.mem = c.mem.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 8);
}
// Vzpomínky na panovníka určují věrnost. Křivda na otci přechází zčásti i na syna, který nastoupí po něm.
function bondSum(s, c, who) { return clamp(sum((c.mem || []).filter(m => m.w === who).map(m => m.v)), -30, 25); }
const kinOf = (s, c) => officers(s, c.cl || s.player).filter(o => o.id !== c.id && houseKey(o) && houseKey(o) === houseKey(c));
const houseKey = c => { const p = (c.n || "").replace(/ \(.*/, "").split(" "); return p.length > 1 ? p.slice(1).join(" ") : ""; };
function friendsOf(s, c) { return officers(s, s.player).filter(o => o.id !== c.id && (o.mem || []).some(m => m.w === c.id && m.v >= 8)); }
// poprava nebo vyhnání: příbuzní a přátelé nezapomenou
function avenge(s, victims, why, v) {
  const L = P(s).leader; for (const c of victims) for (const o of new Set([...officers(s, s.player).filter(x => houseKey(x) && houseKey(x) === houseKey(c)), ...friendsOf(s, c)])) if (!victims.includes(o) && o.id !== L) remember(s, o, L, "krivda", -v, `${why}: ${c.n}`);
}
function bondTick(s) {
  if (s.month === 0) for (const c of Object.values(s.chars)) if (c.mem) { for (const m of c.mem) m.v = Math.abs(m.v) < 1 ? 0 : r1(m.v * (m.k === "krivda" ? 0.94 : 0.9)); c.mem = c.mem.filter(m => m.v && s.chars[m.w]); }
  const C = P(s); if (!C.alive) return; const os = officers(s, s.player).filter(c => c.id !== C.leader);
  if (os.length > 2 && chance(s, 0.12)) { // přátelství a spory u dvora vznikají samy
    const a = pick(s, os), b = pick(s, os.filter(x => x.id !== a.id && x.loc === a.loc)) || null; if (b) { const good = chance(s, 0.65); remember(s, a, b.id, good ? "pratelstvi" : "krivda", good ? 9 : -9, good ? "společná léta u dvora" : "urážka u stolu"); remember(s, b, a.id, good ? "pratelstvi" : "krivda", good ? 9 : -9, good ? "společná léta u dvora" : "urážka u stolu"); }
  }
  const L = leaderOf(s, s.player);
  if (L && L.sex === "m" && age(s, L) >= 17 && age(s, L) <= 60 && !C.trip && !C.pil && chance(s, 0.008 * evK(s)) && !s.events.some(e => e.id === "_romance")) s.events.push({ id: "_romance", n: pick(s, FEMALE[C.cul] || FEMALE.de) });
  if (L && os.length && chance(s, 0.014 * evK(s))) { const f = os.filter(c => !c.dyn).sort((a, b) => bondSum(s, b, L.id) - bondSum(s, a, L.id)); if (f.length) { const worst = f[f.length - 1]; if (bondSum(s, worst, L.id) <= -10) s.events.push({ id: "_krivda", cid: worst.id }); else s.events.push({ id: "_pritel", cid: f[0].id }); } }
}

// ---------- výchova ----------
const EDU = { ved: "vojevůdce", uda: "rytířská", roz: "učená", spr: "správní" };
function eduTick(s) {
  const C = P(s); if (!C.alive) return;
  for (const c of Object.values(s.chars)) {
    if (c.cl !== s.player || c.st !== "kid" || !c.dyn) continue; const a = age(s, c); if (a < 5) continue;
    if (c.focus && chance(s, 0.12 + 0.22 * retQ(s, "vychovatel"))) c[c.focus] = Math.min(90, (c[c.focus] || 15) + 1);
    c.eduA = c.eduA || []; for (const lim of [6, 9, 12, 14]) if (a === lim && !c.eduA.includes(lim)) { c.eduA.push(lim); s.events.push({ id: "_dite", cid: c.id, k: pick(s, Object.keys(CHILD)) }); break; }
  }
}
// dětské příhody formují povahu; [text, volby [popis, vlastnost, schopnost, změna]]
const CHILD = {
  rvacka: { t: "Rvačka na nádvoří", x: "se popral{a} se synem podkoního a přišel{a} s rozbitým nosem.", o: [["Pochválit za odvahu", "stateny", "uda", 5], ["Přimět k omluvě", "skromny", "spr", 4], ["Potrestat metlou", "prchlivy", "ved", 3]] },
  kniha: { t: "Zmizelá kniha", x: "si v noci u svíčky četl{a} kroniku, kterou vzal{a} z kaplanovy truhly.", o: [["Darovat vlastní knihu", "moudry", "roz", 7], ["Naučit žádat o dovolení", "zbozny", "spr", 4], ["Nechat to na kaplanovi", null, "roz", 3]] },
  zebrak: { t: "Žebrák u brány", x: "dal{a} žebrákovi svůj plášť a teď se třese zimou.", o: [["Pochválit štědrost", "stedry", "spr", 4], ["Vysvětlit cenu věcí", "hospodar", "spr", 6], ["Vysmát se tomu", "lakomy", "roz", 3]] },
  lez: { t: "Rozbitý pohár", x: "svedl{a} rozbití vzácného poháru na páže a páže málem dostalo výprask.", o: [["Ocenit důvtip", "lstivy", "roz", 6], ["Trvat na pravdě", "verny", "ved", 4], ["Potrestat oba", "kruty", "ved", 4]] },
  sen: { t: "Dřevěné vojsko", x: "rozestavil{a} v síni dřevěné vojáky a vede proti sobě dvě armády.", o: [["Poslat k veliteli posádky", "vojevudce", "ved", 6], ["Zahrát si s ním{ní}", null, "ved", 4], ["Uklidit hračky, čeká latina", "moudry", "roz", 4]] },
  posel: { t: "Cizí vyslanec", x: "oslovil{a} u večeře cizího vyslance a vyptal{a} se ho na všechno.", o: [["Nechat při jednáních sedět vedle sebe", "diplomat", "roz", 5], ["Pokárat za drzost", "skromny", "spr", 3], ["Žertovat o tom", "ctizadostivy", "ved", 4]] },
};
const childTxt = (c, x) => `${c.n.split(" ")[0]} ` + (c.sex === "m" ? x.replace(/\{a\}/g, "") : x.replace(/přišel\{a\}/g, "přišla").replace(/\{a\}/g, "a"));
function raise(s, c, o) { const [, tr, k, v] = o; c[k] = Math.min(92, (c[k] || 15) + v); let m = `${STATS[k]} +${v}`; if (tr && (c.traits || []).length < 3 && !c.traits.includes(tr) && chance(s, 0.65)) { c.traits.push(tr); m += `, povaha: ${TRAITS[tr].n.toLowerCase()}`; } return `${c.n.split(" ")[0]}: ${m}.`; }
