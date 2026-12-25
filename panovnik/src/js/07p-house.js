// Levobočci, uchazeči o trůn, strany u dvora, vazalské rody, biskupové a rodová kronika.

// ---------- levobočci ----------
function bornBastard(s, mother) { const C = P(s), L = leaderOf(s, s.player); const k = makeChar(s, { n: `${pick(s, SONS[C.cul] || SONS.de)} Levoboček`, sex: "m", by: s.year, cl: s.player, st: "kid", dyn: 0, bast: 1, father: L.id, loc: C.capital, ved: rint(s, 15, 35), uda: rint(s, 15, 35), roz: rint(s, 15, 35), spr: rint(s, 15, 35) }); k.motherN = mother; return k; }
function legitimize(s, id) { const c = chr(s, id); if (!c || !c.bast || c.cl !== s.player) return "Není levoboček."; if ((s.pope.op[s.player] || 0) < 0) return "Papež ti není nakloněn."; if (!pay(s, s.player, 300)) return "Papežská listina stojí 300 zl."; c.bast = 0; c.dyn = 1; c.loy = 100; c.n = c.n.replace("Levoboček", `(${P(s).house.split(" (")[0]})`); s.pope.op[s.player] -= 8; remember(s, c, P(s).leader, "vdek", 20, "uznání za syna"); log(s, `${c.n} byl uznán za právoplatného syna.`, "rod", [s.player]); return null; }

// ---------- uchazeči o trůn ----------
// Po smrti vládce se může přihlásit bratr, strýc nebo levoboček.
function claimants(s) { const L = P(s).leader; return Object.values(s.chars).filter(c => c.cl === s.player && c.id !== L && c.sex === "m" && !c.c && c.st === "off" && age(s, c) >= 17 && (c.dyn || c.bast)).sort((a, b) => sum(STAT_IDS.map(k => st(b, k))) - sum(STAT_IDS.map(k => st(a, k)))); }
function successionTick(s) {
  const C = P(s); if (!C.alive) return; if (s.lastLeader === undefined || s.lastLeader === null) { s.lastLeader = C.leader; return; } if (s.lastLeader === C.leader) return; const old = s.lastLeader; s.lastLeader = C.leader; sagaReign(s);
  // vzpomínky na starého pána přecházejí na nového slabší
  for (const c of officers(s, s.player)) for (const m of (c.mem || []).filter(x => x.w === old)) if (Math.abs(m.v) >= 4 && c.id !== C.leader) remember(s, c, C.leader, m.k, r1(m.v * 0.5), m.t);
  const cl = claimants(s)[0]; if (!cl) return; const L = leaderOf(s, s.player), t = c => sum(STAT_IDS.map(k => st(c, k))); let r = 0.18 + (t(cl) - t(L)) / 500 + (age(s, L) < 16 ? 0.25 : 0) + (cl.bast ? 0.15 : 0) + (cl.traits.includes("ctizadostivy") ? 0.2 : 0) - C.stab * 0.05 - (cl.traits.includes("verny") ? 0.2 : 0);
  if (chance(s, clamp(r, 0.03, 0.75)) && clanProvs(s, s.player).length >= 4) s.events.push({ id: "_uchazec", cid: cl.id });
}
function civilWar(s, cid) {
  const c = chr(s, cid), C = P(s), n = Math.max(1, Math.floor(clanProvs(s, s.player).length / 5)), ps = clanProvs(s, s.player).filter(p => p.id !== C.capital && !p.siege && !p.occ).sort((a, b) => a.loy - b.loy); if (!ps.length) return "Uchazeč nikoho nenašel a uprchl.";
  const take = [ps[0]]; for (const p of take) for (const x of p.nb) { const q = s.provs[x]; if (take.length < n && ps.includes(q) && !take.includes(q)) take.push(q); }
  const id = foundClan(s, s.player, c, take, { n: "Stoupenci " + c.n.split(" ")[0], house: `${C.house.split(" (")[0]} (${c.n.split(" ")[0]})`, how: "vzpoura", relFrom: -80, set: { rebel: true, col: "#7a3b3b", gold: 400, grain: 300, prestige: 60 } }); s.wars.push({ a: id, b: s.player, start: s.turn }); return `${c.n} strhl na svou stranu ${take.length === 1 ? "kraj " + take[0].n : `kraje ${take.map(p => p.n).join(", ")}`}. Začala válka o dědictví.`;
}

// ---------- strany u dvora ----------
const PARTIES = {
  valecna: { n: "Válečná strana", d: "chce slávu, dobré vojsko a výboje", col: "#a3332b", f: c => st(c, "ved") + st(c, "uda") }, panska: { n: "Panská strana", d: "chce léna, hodnosti a klid od daní", col: "#7a5a2e", f: c => st(c, "spr") * 2 },
  duchovni: { n: "Duchovní strana", d: "chce přízeň papeže, kláštery a mír", col: "#5b4a8a", f: c => st(c, "roz") * 1.4 + (c.traits.includes("zbozny") ? 70 : 0) }, kupecka: { n: "Kupecká strana", d: "chce města, trhy a smlouvy", col: "#2f6b5a", f: c => st(c, "roz") + st(c, "spr") * 0.7 + (c.burgher ? 80 : 0) },
};
const partyOf = c => c.party;
function partyMembers(s, k) { return officers(s, s.player).filter(c => c.id !== P(s).leader && !c.dyn && c.party === k); }
const partyPower = (s, k) => sum(partyMembers(s, k).map(c => 1 + c.rank * 1.5 + (Object.values(s.provs).some(p => p.lord === c.id) ? 2 : 0)));
function partyTick(s) {
  const C = P(s); if (!C.alive) return; C.party = C.party || { valecna: 50, panska: 50, duchovni: 50, kupecka: 50 };
  for (const c of officers(s, s.player)) if (!c.party && !c.dyn) c.party = Object.keys(PARTIES).map(k => [k, PARTIES[k].f(c) + rint(s, 0, 60)]).sort((a, b) => b[1] - a[1])[0][0];
  const war = enemiesOf(s, s.player).length, ps = clanProvs(s, s.player), T = {
    valecna: 45 + (war ? 15 : -4) + Math.min(15, (C.wins || 0) * 2) + (C.laws ? [0, 3, 8][C.laws.vojsko] : 0), panska: 60 - C.tax * 5 + (C.prestige - 200) / 40,
    duchovni: 48 + (s.pope.op[s.player] || 0) / 4 - (C.excom > s.turn ? 30 : 0) - (war ? 8 : 0) + Math.min(10, sum(ps.map(p => bl(p, "klaster"))) * 2), kupecka: 40 + (C.treaties || []).length * 6 + Math.min(20, specKinds(s, s.player).size * 4) - (war ? 8 : 0) };
  for (const k of Object.keys(PARTIES)) { C.party[k] = r1(clamp(C.party[k] + (clamp(T[k], 0, 100) - C.party[k]) * 0.05, 0, 100)); const v = (C.party[k] - 50) / 160; for (const c of partyMembers(s, k)) c.loy = clamp(c.loy + v, 0, 100); }
  if (s.turn > 10 && (s.flags.partyT || 0) <= s.turn && chance(s, 0.12 * evK(s))) { const k = Object.keys(PARTIES).filter(x => partyMembers(s, x).length).sort((a, b) => partyPower(s, b) * (120 - C.party[b]) - partyPower(s, a) * (120 - C.party[a]))[0]; if (k) { s.flags.partyT = s.turn + 14; s.events.push({ id: "_strana", k, cid: partyMembers(s, k).sort((a, b) => b.rank - a.rank)[0].id }); } }
  // vazalské rody se spojují sňatky
  if (chance(s, 0.012 * evK(s))) { const o = officers(s, s.player).filter(c => c.id !== C.leader && !c.dyn && houseKey(c)); if (o.length > 3) { const a = pick(s, o), b = pick(s, o.filter(x => houseKey(x) !== houseKey(a))); if (b) s.events.push({ id: "_vazsvatba", cid: a.id, b: b.id }); } }
}
const partyMove = (s, k, v) => { const C = P(s); if (C.party) C.party[k] = clamp(C.party[k] + v, 0, 100); };

// ---------- biskupové ----------
const SEES = { praha: "Praha", olomouc: "Olomouc", viden: "Vídeň", krakov: "Krakov", vratislav: "Vratislav", poznan: "Poznaň", hnezdno: "Hnězdno", ostrihom: "Ostřihom", misen: "Míšeň", magdeburg: "Magdeburk", pasov: "Pasov", salcburk: "Salcburk", wurzburg: "Würzburg", rezno: "Řezno", augsburg: "Augsburg", zahreb: "Záhřeb" };
const BISH = { kral: { n: "muž panovníka", d: "+8 zl měsíčně" }, papez: { n: "muž papeže", d: "přízeň papeže +0,25 měsíčně" }, kapitula: { n: "volba kapituly", d: "spokojenost kraje +0,3 měsíčně" } };
const seesOf = s => clanProvs(s, s.player).filter(p => SEES[p.id] && !p.occ);
const bishopGold = s => seesOf(s).filter(p => p.bishop && p.bishop.k === "kral").length * 8;
function bishopTick(s) {
  const C = P(s); if (!C.alive) return;
  for (const p of seesOf(s)) {
    if (p.bishop === undefined) p.bishop = { n: genName(s, C.cul, "m"), k: "kapitula", y: s.year };
    if (!p.bishop) { if (!s.events.some(e => e.id === "_biskup" && e.pid === p.id)) s.events.push({ id: "_biskup", pid: p.id, c: ["kral", "papez", "kapitula"].map(k => ({ k, n: genName(s, C.cul, "m") })) }); continue; }
    if (p.bishop.k === "papez") s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 0.25); if (p.bishop.k === "kapitula") p.loy = Math.min(90, Math.max(p.loy, p.loy + 0.3));
    if (chance(s, 0.004 + (s.year - p.bishop.y) * 0.0004)) { log(s, `Zemřel biskup ${p.bishop.n} (${SEES[p.id]}).`, "cirkev", [s.player]); p.bishop = null; }
  }
}
function setBishop(s, pid, k, n) { const p = s.provs[pid]; p.bishop = { n, k, y: s.year }; if (k === "kral") { s.pope.op[s.player] = (s.pope.op[s.player] || 0) - 10; partyMove(s, "panska", 5); partyMove(s, "duchovni", -8); } if (k === "papez") { s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 10); partyMove(s, "duchovni", 8); } if (k === "kapitula") mod(s, "duchovni", 8, 24, "Svobodná volba biskupa"); log(s, `Novým biskupem (${SEES[pid]}) je ${n}, ${BISH[k].n}.`, "cirkev", [s.player]); return ""; }

// ---------- rodová kronika ----------
// Zapisuje jen to, na čem záleží: války, dobytá i ztracená místa, rod, stavby a řeč panovníka.
const SAGA_CATS = ["valka", "rod", "stavby", "povstani", "politika", "panovnik", "rise", "cirkev"];
function sagaReign(s) { const C = P(s), L = leaderOf(s, s.player); if (!L) return; s.saga = s.saga || []; const o = s.saga[s.saga.length - 1]; const now = { p: clanProvs(s, s.player).length, g: Math.round(C.gold), pr: Math.round(C.prestige) }; if (o && !o.end) { o.end = s.year; o.to = now; } s.saga.push({ id: L.id, n: L.n, house: C.house, y: s.year, from: now, wars: 0, lines: [] }); }
function sagaTick(s) {
  if (!P(s).alive) return; if (!s.saga || !s.saga.length) sagaReign(s); const R = s.saga[s.saga.length - 1], m = s.month === 0 ? 11 : s.month - 1;
  for (const l of s.log) { if (l.y * 12 + l.m < s.year * 12 + s.month - 1) break; if (l.saga || !l.cl || !l.cl.includes(s.player) || !SAGA_CATS.includes(l.cat) || !/dobyl|dobyt|vyhlás|mír|korunov|zvolen|Narodil|Zemřel|vzbouř|povstán|velké dílo|koupili|svaté cest|Bitva|vyhrál|zrad|dědictví|uznán|Lapkové|proslulo|sbírka|Sbírka|klatb/i.test(l.txt) || /^Dokončeno: (?!.*prestiž)/.test(l.txt) || /^Zemřel biskup/.test(l.txt)) continue; l.saga = 1; if (/válk/i.test(l.txt)) R.wars++; if (R.lines.length < 260) R.lines.push({ y: l.y, t: l.txt }); }
}
function sagaText(s) {
  const word = (n, a, b, c) => (n === 1 ? a : n > 1 && n < 5 ? b : c);
  return (s.saga || []).map((R, i) => { const L = chr(s, R.id), to = R.to || { p: clanProvs(s, s.player).length, pr: Math.round(P(s).prestige) }, d = to.p - R.from.p, end = R.end || s.year, yrs = end - R.y; const st_ = L ? STAT_IDS.slice().sort((a, b) => st(L, b) - st(L, a))[0] : "ved";
    const intro = `${i ? `Roku ${R.y} usedl na stolec ${R.n}`.replace(/\.$/, "") + "." : `Kronika začíná roku ${R.y}, kdy zemi vládl ${R.n}`.replace(/\.$/, "") + "."} ${{ ved: "Současníci chválili jeho vojevůdcovské umění.", uda: "Byl to muž meče, který se nebál jít první.", roz: "Říkalo se o něm, že nejdřív myslí a pak teprve mluví.", spr: "Písaři ho měli rádi, protože četl jejich účty." }[st_]} Zdědil ${R.from.p} ${word(R.from.p, "kraj", "kraje", "krajů")}.`;
    const outro = `${R.end ? `Po ${yrs || "necelém"} ${yrs === 1 || !yrs ? "roce" : "letech"} jeho vláda skončila` : `Vládne ${yrs} ${word(yrs, "rok", "roky", "let")}`} a země má ${to.p} ${word(to.p, "kraj", "kraje", "krajů")}. ${d > 2 ? "Potomkům zanechal zemi větší, než jakou dostal." : d < -2 ? "Hranice se za něj smrštily a stařeci vzpomínali na lepší časy." : "Hranice zůstaly zhruba tam, kde byly."}`;
    return { t: R.n, y: `${R.y}–${R.end || "dosud"}`, id: R.id, intro, lines: R.lines, outro }; });
}
function houseTick(s) { retinueTick(s); collTick(s); artTick(s); bondTick(s); eduTick(s); successionTick(s); partyTick(s); bishopTick(s); reignTick(s); sagaTick(s); }
