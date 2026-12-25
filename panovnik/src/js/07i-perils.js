// Lapkové v krajích, najímané žoldnéřské roty a výkyvy úrody.

// ---------- lapkové ----------
// p.band = síla tlupy 0–100. Bere výnos kraje, ruší obchod a zneklidňuje lid.
const bandMult = p => 1 - (p.band || 0) / 200;
function addBand(s, p, v) { if (!p) return; const o = p.band || 0; p.band = clamp(o + v, 0, 100); if (!o && p.band && isPlayer(s, p.owner)) log(s, `V kraji ${p.n} se usadili lapkové.`, "svet", [p.owner]); }
const bandPolice = (s, p) => { const L = chr(s, p.lord); return bl(p, "veze") * 1.5 + Math.min(4, men(p.troops) / 500) + (L ? st(L, "uda") / 40 : 0); };
function banditTick(s) {
  for (const p of Object.values(s.provs)) {
    if (!p.band) {
      let r = ["l", "h", "k"].includes(p.ter) ? 0.003 : 0.001; if (p.loy < 45) r += (45 - p.loy) / 1500; if (p.siege || p.occ) r += 0.012; if ((p.hv || 1) < 0.7) r += 0.006; if (men(p.troops) < 300) r += 0.006;
      if (chance(s, r)) addBand(s, p, rint(s, 15, 30)); continue;
    }
    p.band = clamp(p.band + 3.5 + (p.loy < 40 ? 2 : 0) - bandPolice(s, p), 0, 100);
    if (!isPlayer(s, p.owner) && chance(s, 0.12)) p.band = Math.max(0, p.band - 45);
    if (p.band < 5) { p.band = 0; if (isPlayer(s, p.owner)) log(s, `Posádka vyčistila kraj ${p.n} od lapků.`, "svet", [p.owner]); continue; }
    p.loy = Math.max(5, p.loy - p.band / 120);
    if (p.band > 65 && chance(s, 0.06)) { const n = pick(s, p.nb); if (!s.provs[n].band) addBand(s, s.provs[n], 20); }
    if (isPlayer(s, p.owner) && p.band > 55 && chance(s, 0.07) && !s.events.some(e => e.id === "_lapci")) s.events.push({ id: "_lapci", pid: p.id });
  }
}
const bandHireCost = p => Math.round((p.band || 0) * 4);
function doBandits(s, pid, how) {
  const p = s.provs[pid], C = P(s); if (!p || p.owner !== s.player) return "Není tvůj kraj."; if (!p.band) return "Lapkové tu nejsou."; if (p.occ || p.siege) return "O kraj se válčí.";
  if (p.bandT === s.turn) return "Tento měsíc už se tu zasahovalo.";
  if (how === "vyhnat") {
    if (men(p.troops) < 300) return "Posádka je příliš malá (aspoň 300 mužů)."; if (!pay(s, s.player, 50)) return "Trestná výprava stojí 50 zl.";
    p.bandT = s.turn; const ok = chance(s, bandChance(s, p)), b = p.band; loseMen(p.troops, Math.round(b * (ok ? 1 : 2.5))); p.band = ok ? (b > 65 ? b - 60 : 0) : Math.max(5, b - 12);
    if (ok) { C.prestige += 3; p.loy = Math.min(100, p.loy + 3); } log(s, ok ? `Lapkové v kraji ${p.n} jsou ${p.band ? "rozprášeni, zbytky utekly do lesů" : "pochytáni"}.` : `Výprava proti lapkům v kraji ${p.n} padla do léčky.`, "svet", [s.player]); return null;
  }
  if (how === "najmout") { const c = bandHireCost(p); if (!pay(s, s.player, c)) return `Najmutí stojí ${c} zl.`; const n = Math.round(p.band * 8); p.bandT = s.turn; p.troops.zoldneri += n; p.band = 0; p.loy = Math.max(0, p.loy - 4); log(s, `${n} lapků z kraje ${p.n} vstoupilo do tvých služeb.`, "svet", [s.player]); return null; }
  if (C.prestige < 8) return "Málo prestiže."; C.prestige -= 8; p.bandT = s.turn; p.band = Math.round(p.band / 2); p.loy = Math.min(100, p.loy + 2); log(s, `Lapkům v kraji ${p.n} byla nabídnuta milost, polovina se vrátila k rodinám.`, "svet", [s.player]); return null;
}
const bandChance = (s, p) => { const L = chr(s, p.lord); return clamp(0.4 + men(p.troops) / 4000 + (L ? st(L, "uda") : 30) / 300 - p.band / 250, 0.1, 0.95); };

// ---------- žoldnéřské roty ----------
const COMPANIES = [["Brabantští kopiníci", 80], ["Janovští kušiníci", 85], ["Kumánští jezdci", 75], ["Porýnská rota", 70], ["Švábští pěšáci", 65], ["Lombardští pavézníci", 78], ["Durynští zbrojnoši", 68], ["Vlámští pikenýři", 82]];
const compSign = c => Math.round(c.men * 0.12 + c.q), compWage = c => Math.round(c.men / 100 * 2.5 * c.q / 70);
function companyTick(s) {
  const C = P(s); if (!C.alive) return; C.comps = C.comps || [];
  if (!s.compOffers || s.turn >= (s.flags.compT || 0)) {
    s.flags.compT = s.turn + 6; const used = new Set(C.comps.map(c => c.n)), pool = COMPANIES.filter(c => !used.has(c[0])); s.compOffers = [];
    for (let i = 0; i < 3 && pool.length; i++) { const [n, q] = pool.splice(rint(s, 0, pool.length - 1), 1)[0]; s.compOffers.push({ id: "k" + s.nextId++, n, q, men: rint(s, 6, 20) * 100 }); }
  }
  for (const c of C.comps.slice()) {
    if (C.gold < c.wage) { mutiny(s, c); continue; }
    C.gold -= c.wage; c.left--;
    if (c.left <= 0) { if (!s.events.some(e => e.id === "_rota" && e.k === c.id)) s.events.push({ id: "_rota", k: c.id }); }
    else if (enemiesOf(s, s.player).length && chance(s, 0.03) && !s.events.some(e => e.id === "_preplaceni")) { const E = enemiesOf(s, s.player)[0]; s.events.push({ id: "_preplaceni", k: c.id, by: typeof E === "string" ? E : E.id }); }
  }
}
function hireCompany(s, id, pid) {
  const C = P(s), o = (s.compOffers || []).find(c => c.id === id), p = s.provs[pid]; if (!o) return "Rota už odtáhla."; if (!p || p.owner !== s.player || p.occ || p.siege) return "Vyber vlastní klidný kraj.";
  C.comps = C.comps || []; if (C.comps.length >= 3) return "Víc než tři roty si držet nemůžeš."; const c = compSign(o); if (!pay(s, s.player, c)) return `Závdavek je ${c} zl.`;
  const m = men(p.troops); p.train = Math.round((p.train * m + o.q * o.men) / (m + o.men)); p.troops.zoldneri += o.men; s.compOffers = s.compOffers.filter(x => x !== o);
  C.comps.push({ id: o.id, n: o.n, q: o.q, men: o.men, wage: compWage(o), left: 12 }); log(s, `${o.n} (${o.men} mužů) vstoupili do služby na rok v kraji ${p.n}.`, "valka", [s.player]); return null;
}
// rota odchází: žoldnéři ubudou nejdřív z posádek, pak z vojsk v poli
function companyLeaves(s, c) {
  const C = P(s); C.comps = (C.comps || []).filter(x => x.id !== c.id); let n = c.men, last = null;
  for (const p of clanProvs(s, s.player).sort((a, b) => b.troops.zoldneri - a.troops.zoldneri)) { const x = Math.min(n, p.troops.zoldneri); if (x) { p.troops.zoldneri -= x; n -= x; last = last || p; } }
  for (const a of s.armies.filter(x => x.cl === s.player)) { const x = Math.min(n, a.t.zoldneri || 0); if (x) { a.t.zoldneri -= x; n -= x; } }
  return last || s.provs[C.capital];
}
function mutiny(s, c) { const p = companyLeaves(s, c); if (!p) return; p.loy = Math.max(0, p.loy - 15); p.com = Math.max(1, p.com - 5); addBand(s, p, 60); s.events.push({ id: "_vzpouraroty", n: c.n, pid: p.id }); }
function endCompany(s, id, pay_, free) {
  const C = P(s), c = (C.comps || []).find(x => x.id === id); if (!c) return "Rota už odtáhla.";
  if (pay_ && !free) C.gold -= Math.round(c.men * 0.06); const p = companyLeaves(s, c);
  if (!pay_ && p && chance(s, 0.6)) { addBand(s, p, 40); return `${c.n} odtáhli bez odměny a v kraji ${p.n} se z nich stali lapkové.`; } return `${c.n} odtáhli hledat jiného pána.`;
}

// ---------- výkyvy úrody ----------
// Každé léto se podle krajů rozhodne, kde se urodí a kde ne. Oblast postihne vždy víc sousedních krajů.
function harvestRoll(s) {
  const ps = Object.values(s.provs), spots = Array.from({ length: rint(s, 2, 4) }, () => ({ p: pick(s, ps), a: (rnd(s) * 0.75 - 0.42), r: 1.6 + rnd(s) * 1.8 }));
  for (const p of ps) {
    let v = 1 + (rnd(s) - 0.5) * 0.16; for (const o of spots) { const d = Math.hypot((p.lon - o.p.lon) * 0.65, p.lat - o.p.lat); if (d < o.r) v += o.a * (1 - d / o.r * 0.6); }
    if (v < 1) v += (1 - v) * 0.25 * ((p.imp || {}).sypky || 0); p.hv = clamp(Math.round(v * 100) / 100, 0.45, 1.4);
  }
  const avg = sum(ps.map(p => p.hv)) / ps.length * ((s.weather && WEATHER[s.weather.t].harvest) || 1); s.market.obili = clamp(s.market.obili * (1 + (1 - avg) * 1.6), 0.5, 2);
  for (const p of ps) if (p.hv < 0.7) p.loy = Math.max(5, p.loy - 4); else if (p.hv > 1.2) p.loy = Math.min(100, p.loy + 2);
  const mine = clanProvs(s, s.player), bad = mine.filter(p => p.hv < 0.75), good = mine.filter(p => p.hv > 1.18); if (!P(s).alive || !mine.length) return;
  if (bad.length >= Math.max(1, mine.length / 5)) s.events.push({ id: "_neuroda", ps: bad.map(p => p.id) });
  else if (good.length >= Math.max(1, mine.length / 4)) s.events.push({ id: "_hojnost", ps: good.map(p => p.id) });
}
IMPROVE.sypky = { n: "Zemské sýpky", art: "trh", d: "každý stupeň zmírní neúrodu v kraji o čtvrtinu", e: () => {} };
const reliefGrain = (s, e) => e.ps.length * 40;
function perilTick(s) { if (s.month === 7) harvestRoll(s); banditTick(s); companyTick(s); }
