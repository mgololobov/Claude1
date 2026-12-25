// Intriky proti cizím rodům, síť zvědů, osobní sok, zemský sněm a rozpad přerostlých říší.

// ---------- nový rod na mapě (vzpoura, úděl, dělení říše) ----------
// Každý rod musí mít všechny položky, se kterými počítá měsíční tah.
function ensureClan(C) {
  if (!C.mp) C.mp = { adm: 60, dip: 60, mil: 60 };
  if (C.stab == null) C.stab = 0; if (C.we == null) C.we = 0; if (C.wins == null) C.wins = 0;
  for (const k of ["ideas", "missions", "claims", "techs", "rel", "last", "offices"]) if (!C[k]) C[k] = {};
  if (!C.relig) C.relig = "kat"; if (!C.titles) C.titles = [];
}
function ensureWorld(s) { for (const C of Object.values(s.clans)) ensureClan(C); }
function foundClan(s, from, leader, provs, o) {
  const id = (o.pre || "r") + s.nextId++, F = s.clans[from];
  const C = s.clans[id] = Object.assign({ id, n: o.n, house: o.house, t: "pán", type: "dyn", cul: F.cul, col: "#888", hre: F.hre, aggr: 0.5, alive: true, leader: leader.id, capital: provs[0].id, gold: 100, grain: 200, kone: 10, zbroj: 10,
    prestige: 40, piety: 40, tax: 2, rel: {}, techs: Object.assign({}, F.techs), res: { cur: null, pts: 0 }, vassalOf: null, vassalSince: 0, titles: [], excom: 0, last: {}, relig: F.relig }, o.set || {});
  ensureClan(C); C.startProvs = provs.length;
  for (const x of aliveClans(s)) if (x.id !== id) { const v = x.id === from ? (o.relFrom || 0) : 0; C.rel[x.id] = v; x.rel[id] = v; }
  s.pope.op[id] = 20; for (const e of EXT_ELECTORS) s.hre.ext[e.id][id] = 0;
  leader.cl = id; leader.loy = 100; leader.dyn = 1; leader.rank = 4; leader.st = "off"; leader.loc = provs[0].id; leader.army = null;
  for (const p of provs) { transferProv(s, p.id, id, o.how || "vzpoura"); if (!p.cores.includes(id)) p.cores.push(id); }
  assignLords(s, id); return id;
}

// ---------- rozpad přerostlých říší ----------
// Smrt vládce velké říše (16+ krajů): příbuzný si vezme vzdálené kraje. Uhry se tak roku 1262 opravdu dělily mezi Bélu IV. a Štěpána.
function partition(s, cid) {
  const C = s.clans[cid], ps = clanProvs(s, cid); if (ps.length < 16 || isPlayer(s, cid) || C.type !== "dyn") return null;
  if (!chance(s, Math.min(0.85, 0.35 + (ps.length - 16) * 0.05))) return null;
  const pret = heirsOf(s, cid).find(c => c.st === "off" && age(s, c) >= 16 && !c.army) || genOfficer(s, cid, C.cul, C.capital, { dyn: 1, rank: 4, loy: 100, n: pick(s, SONS[C.cul] || SONS.de) + " (" + C.house.split(" (")[0] + ")" });
  const cap = s.provs[C.capital], far = ps.filter(p => p.id !== C.capital && !p.siege && !p.occ).sort((a, b) => dist(b, cap) - dist(a, cap)); if (!far.length) return null;
  // souvislý kus říše kolem nejvzdálenějšího kraje
  const want = Math.floor(ps.length * 0.38), take = [far[0]], seen = new Set([far[0].id]);
  for (let i = 0; i < take.length && take.length < want; i++) for (const n of take[i].nb) { const q = s.provs[n]; if (!seen.has(n) && far.includes(q) && take.length < want) { seen.add(n); take.push(q); } }
  if (take.length < 3) return null;
  const id = foundClan(s, cid, pret, take, { pre: "d", n: C.n + " (" + take[0].n + ")", house: C.house.split(" (")[0] + " (" + pret.n.split(" ")[0] + ")", how: "úděl", relFrom: -45, set: { t: "vévoda", aggr: 0.5, gold: Math.round(C.gold * 0.35), grain: Math.round(C.grain * 0.35), prestige: Math.round(C.prestige * 0.5), col: shiftCol(C.col) } });
  C.gold = Math.round(C.gold * 0.65); C.grain = Math.round(C.grain * 0.65);
  s.truces[pairKey(cid, id)] = s.turn + 18;
  news(s, `Říše rodu ${C.house} se rozpadla: ${pret.n} si vzal ${take.length} krajů (${take.slice(0, 4).map(p => p.n).join(", ")}${take.length > 4 ? "…" : ""}) a vládne sám.`, "rod", [cid, id]);
  if (P(s).alive) s.events.push({ id: "_rozpad", from: cid, to: id, n: take.length });
  return id;
}
function shiftCol(c) { const m = /^#([0-9a-f]{6})$/i.exec(c || ""); if (!m) return "#8a7a9a"; const v = parseInt(m[1], 16); return "#" + [v >> 16 & 255, v >> 8 & 255, v & 255].map(x => Math.round(x * 0.6 + 150 * 0.4).toString(16).padStart(2, "0")).join(""); }
// Čím větší říše, tím spíš se vzdálený purkrabí osamostatní (jen soupeři; hráče hlídají spiknutí a stabilita).
function giantTick(s) {
  for (const C of aliveClans(s)) {
    const n = clanProvs(s, C.id).length; if (isPlayer(s, C.id) || C.type !== "dyn" || n < 20 || !chance(s, (n - 19) * 0.0025)) continue;
    const c = clanProvs(s, C.id).filter(p => p.id !== C.capital && p.lord && !p.siege && !p.occ).map(p => chr(s, p.lord)).filter(x => x && !x.dyn && x.id !== C.leader).sort((a, b) => a.loy - b.loy)[0];
    if (c) vassalRevolt(s, c);
  }
}

// ---------- síť zvědů ----------
const SPYNET = [{ n: "Žádná", pay: 0 }, { n: "Pár donašečů", pay: 10 }, { n: "Síť zvědů", pay: 28 }, { n: "Oči a uši všude", pay: 60 }];
const spyLvl = (s, cid) => (s.clans[cid] && s.clans[cid].spy) || 0;
function setSpyNet(s, v) { v = clamp(+v || 0, 0, 3); P(s).spy = v; log(s, `Síť zvědů: ${SPYNET[v].n.toLowerCase()} (${SPYNET[v].pay} zl měsíčně).`, "politika", [s.player]); return null; }

// ---------- intriky ----------
const INTRIGUES = {
  pomluvy: { n: "Šířit pomluvy", art: "hudba", cost: 80, base: 0.6, d: "Žakéři zpívají o hříších jejich dvora: jejich vztah se všemi rody −8, prestiž −15." },
  rozestvat: { n: "Rozeštvat spojence", art: "uceni", cost: 150, base: 0.42, d: "Podvržený dopis rozbije jedno jejich spojenectví.", ok: (s, t) => aliveClans(s).some(o => o.id !== t && allied(s, t, o.id)) ? null : "Nemají spojence." },
  zhar: { n: "Zapálit sýpky", art: "pozar", cost: 120, base: 0.48, d: "Shoří třetina jejich obilí a kus zásob zbroje, v sídle klesne spokojenost." },
  odtrhnout: { n: "Podplatit purkrabího", art: "spiknuti", cost: 350, base: 0.3, d: "Nejméně věrný purkrabí se vzbouří a odtrhne svůj kraj.", ok: (s, t) => weakLord(s, t) ? null : "Nemají purkrabího, který by se dal koupit." },
  vrah: { n: "Najmout vraha", art: "spiknuti", cost: 500, base: 0.2, d: "Těžce zraní nebo zabije hlavu rodu. Prozrazení je hanba před celým křesťanstvem." },
};
function weakLord(s, t) { const C = s.clans[t]; if (clanProvs(s, t).length < 2) return null; return clanProvs(s, t).filter(p => p.lord && p.id !== C.capital && !p.siege && !p.occ).map(p => chr(s, p.lord)).filter(c => c && !c.dyn && c.id !== C.leader).sort((a, b) => a.loy - b.loy)[0] || null; }
function intrigueChance(s, from, to, k, agent) {
  const I = INTRIGUES[k]; let v = I.base + (agent ? st(agent, "roz") - 50 : 0) / 220 + spyLvl(s, from) * 0.07 - spyLvl(s, to) * 0.09 - officeVal(s, to, "sudi") / 900;
  if (k === "odtrhnout") { const w = weakLord(s, to); if (w) v += (55 - w.loy) / 120; }
  if (k === "vrah" && hasCourt(s, to, "lekar")) v -= 0.05;
  return clamp(v, 0.04, 0.88);
}
const exposeChance = (s, from, k) => clamp(0.55 - spyLvl(s, from) * 0.09 + (k === "vrah" ? 0.15 : 0), 0.15, 0.8);
// provede zdařenou intriku a vrátí popis
function intrigueEffect(s, from, to, k) {
  const T = s.clans[to];
  if (k === "pomluvy") { for (const o of aliveClans(s)) if (o.id !== to && o.id !== from) addRel(s, to, o.id, -8); T.prestige = Math.max(0, T.prestige - 15); return `o rodu ${T.house} si každý šeptá to nejhorší.`; }
  if (k === "rozestvat") { const al = aliveClans(s).filter(o => o.id !== to && o.id !== from && allied(s, to, o.id)).sort((a, b) => clanPower(s, b.id) - clanPower(s, a.id))[0]; if (!al) return "spojenectví se mezitím rozpadlo samo."; delete s.alliances[pairKey(to, al.id)]; addRel(s, to, al.id, -35); return `spojenectví rodů ${T.house} a ${al.house} je u konce.`; }
  if (k === "zhar") { const g = Math.round(T.grain / 3); T.grain -= g; T.zbroj = Math.floor((T.zbroj || 0) * 0.7); const p = s.provs[T.capital]; if (p) p.loy = Math.max(0, p.loy - 10); return `shořelo ${g} obilí a část zbrojnice.`; }
  if (k === "odtrhnout") { const w = weakLord(s, to); if (!w) return "purkrabí už není k nalezení."; const p = Object.values(s.provs).find(q => q.lord === w.id); vassalRevolt(s, w); return `${w.n} se vzbouřil${p ? ` v kraji ${p.n}` : ""}.`; }
  const L = leaderOf(s, to); if (!L) return "vládce nebyl k nalezení.";
  if (chance(s, 0.45)) { const n = L.n; kill(s, L, "zavražděn"); return `${n} je mrtev.`; }
  L.hp = Math.max(5, L.hp - rint(s, 25, 45)); return `${L.n} přežil, ale s těžkou ranou.`;
}
function exposed(s, from, to, k) {
  const F = s.clans[from]; addRel(s, from, to, k === "vrah" ? -45 : -25); F.prestige = Math.max(0, F.prestige - (k === "vrah" ? 40 : 10));
  if (k === "vrah") { s.pope.op[from] = (s.pope.op[from] || 0) - 25; for (const o of aliveClans(s)) if (o.id !== from && o.id !== to) addRel(s, from, o.id, -6); }
  // poškozený má záminku k válce
  const q = clanProvs(s, from).find(p => p.nb.some(n => s.provs[n].owner === to)) || clanProvs(s, from)[0]; if (q) s.clans[to].claims[q.id] = s.turn + 36;
}
function doIntrigue(s, to, k, agentId) {
  const C = P(s), I = INTRIGUES[k], T = s.clans[to], a = chr(s, agentId);
  if (!I || !T || !T.alive || to === s.player) return "Vyber cizí rod.";
  if (!a || a.cl !== s.player || a.st !== "off" || a.army || a.id === C.leader) return "Vyber muže, který intriku povede.";
  if (a.acted === s.turn) return `${a.n} už tento měsíc jedná.`;
  C.intr = C.intr || {}; if ((C.intr[to] || 0) > s.turn) return `U rodu ${T.house} jsou teď ostražití (ještě ${C.intr[to] - s.turn} měs.).`;
  const e = I.ok && I.ok(s, to); if (e) return e; if (!pay(s, s.player, I.cost)) return `Intrika stojí ${I.cost} zl.`;
  const pr = intrigueChance(s, s.player, to, k, a), ok = chance(s, pr), ex = chance(s, exposeChance(s, s.player, k) * (ok ? 0.5 : 1));
  a.acted = s.turn; a.merit += ok ? 15 : 3; C.intr[to] = s.turn + 6; let txt = ok ? `Podařilo se: ${intrigueEffect(s, s.player, to, k)}` : "Nezdařilo se.";
  if (ex && T.alive) { exposed(s, s.player, to, k); txt += " Stopy vedou k tobě – mají záminku k válce."; if (!ok && chance(s, 0.4) && a.st === "off" && a.cl === s.player) { capture(s, a, to); txt += ` ${a.n} byl zajat.`; } }
  else txt += " Nikdo neví, kdo za tím stojí.";
  log(s, `${I.n} (${T.house}): ${txt}`, "politika", [s.player, to]); s.events.push({ id: "_intrika", k, to, ok, txt }); return null;
}

// ---------- osobní sok ----------
function rivalScore(s, o) { const near = clanProvs(s, o).some(p => p.nb.some(n => s.provs[n].owner === s.player)); return -rel(s, s.player, o) + (near ? 35 : -40) + Math.min(30, clanPower(s, o) / Math.max(1, clanPower(s, s.player)) * 25); }
function rivalTick(s) {
  const C = P(s); if (!C.alive) return; const R = s.rival;
  if (R) {
    const T = s.clans[R.id];
    if (!T || !T.alive || T.vassalOf === s.player || clanProvs(s, R.id).length <= Math.floor(R.p0 / 2)) { C.prestige += 60; for (const c of officers(s, s.player)) c.loy = Math.min(100, c.loy + 3); s.events.push({ id: "_sokpad", cl: R.id }); s.rival = null; s.flags.rivalCd = s.turn + 30; return; }
    if (rel(s, s.player, R.id) > 35 || married(s, s.player, R.id) && rel(s, s.player, R.id) > 15) { log(s, `Nepřátelství s rodem ${T.house} vyprchalo.`, "diplomacie", [s.player, R.id]); s.rival = null; s.flags.rivalCd = s.turn + 24; return; }
    R.p0 = Math.max(R.p0, clanProvs(s, R.id).length);
    if (!s.events.some(e => e.id === "_sokutok") && chance(s, 0.028 * Math.max(0.6, dprof(s).hunt))) rivalStrike(s, R.id);
    return;
  }
  if (s.turn < 8 || (s.flags.rivalCd || 0) > s.turn || !chance(s, 0.12)) return;
  const o = aliveClans(s).filter(x => x.id !== s.player && x.type === "dyn" && x.vassalOf !== s.player && C.vassalOf !== x.id && !allied(s, s.player, x.id) && rel(s, s.player, x.id) < 5).sort((a, b) => rivalScore(s, b.id) - rivalScore(s, a.id))[0]; if (!o) return;
  s.rival = { id: o.id, since: s.turn, p0: clanProvs(s, o.id).length }; addRel(s, s.player, o.id, -15); s.events.push({ id: "_sok", cl: o.id });
}
function rivalStrike(s, rid) {
  const C = P(s), T = s.clans[rid], ag = officers(s, rid).filter(c => c.id !== T.leader).sort((a, b) => st(b, "roz") - st(a, "roz"))[0];
  const ks = ["pomluvy", "zhar", "loupez"]; if (weakLord(s, s.player) && weakLord(s, s.player).loy < 60) ks.push("uplatky"); if (dprof(s).hunt >= 1.2) ks.push("vrah");
  const k = pick(s, ks), stop = chance(s, clamp(0.12 + spyLvl(s, s.player) * 0.2 + officeVal(s, s.player, "sudi") / 500 - (ag ? st(ag, "roz") : 40) / 500, 0.03, 0.85)); let txt;
  if (stop) { txt = { pomluvy: "Tví zvědové chytili žakéře placeného tvým sokem dřív, než stačil zazpívat.", zhar: "Stráže dopadly žháře s loučí u královských sýpek.", loupez: "Lupiči mířící na tvou komoru skončili v poutech.", uplatky: "Zvědové zadrželi posla s měšcem zlata pro jednoho z tvých purkrabích.", vrah: "V kuchyni zadrželi muže s lahvičkou jedu. Přiznal, kdo ho platí." }[k]; C.prestige += 8; }
  else if (k === "pomluvy") { C.prestige = Math.max(0, C.prestige - 15); for (const o of aliveClans(s)) if (o.id !== s.player && o.id !== rid) addRel(s, s.player, o.id, -4); txt = "Po dvorech koluje posměšná píseň o tvém rodu. Prestiž −15 a vztahy se všemi −4."; }
  else if (k === "zhar") { const g = Math.round(C.grain * 0.2); C.grain -= g; txt = `V noci vzplály sýpky. Shořelo ${g} obilí.`; }
  else if (k === "loupez") { const g = Math.round(Math.min(600, C.gold * 0.15)); C.gold -= g; txt = `Berní vůz byl přepaden. Zmizelo ${g} zl.`; }
  else if (k === "uplatky") { const w = weakLord(s, s.player); w.loy = Math.max(0, w.loy - 18); txt = `${w.n} přijal cizí zlato. Jeho věrnost klesla o 18.`; }
  else { const L = leaderOf(s, s.player); L.hp = Math.max(8, L.hp - guardDmg(s, rint(s, 15, 30), true)); txt = `${L.n} pil z otráveného poháru. Přežil, ale je sláb (zdraví ${Math.round(L.hp)}).`; }
  s.events.push({ id: "_sokutok", cl: rid, stop, txt });
}
function giveCB(s, from, to) { const q = clanProvs(s, to).find(p => p.nb.some(n => s.provs[n].owner === from)) || clanProvs(s, to)[0]; if (q) s.clans[from].claims[q.id] = s.turn + 24; return q; }

// ---------- zemský sněm ----------
const DIET_ASK = {
  berne: { n: "Zemská berně", d: "jednorázově zlato za pět měsíců výnosu krajů", bias: { slechta: -8, duchovni: -4, mestane: -12, sedlaci: -16 }, e: s => { const g = Math.round(sum(clanProvs(s, s.player).filter(p => !p.occ).map(p => provGold(s, p))) * 5); P(s).gold += g; return `Sněm povolil berni ${g} zl.`; } },
  hotovost: { n: "Zemská hotovost", d: "do každého kraje nastoupí pěší podle počtu obyvatel", bias: { slechta: 6, duchovni: 0, mestane: -6, sedlaci: -14 }, e: s => { let n = 0; for (const p of clanProvs(s, s.player)) { if (p.siege || p.occ) continue; const x = Math.max(0, Math.min(Math.round(p.pop * 10), troopCap(p) - men(p.troops))); p.troops.pesi += x; n += x; } return `Do zbroje nastoupilo ${n} mužů.`; } },
  rad: { n: "Zemský mír", d: "stabilita +1, spokojenost krajů +6 a prestiž +20", bias: { slechta: -10, duchovni: 10, mestane: 10, sedlaci: 8 }, e: s => { changeStab(s, s.player, 1, "zemský mír"); for (const p of clanProvs(s, s.player)) p.loy = Math.min(100, p.loy + 6); P(s).prestige += 20; return "Stavy přísahaly zemský mír. Loupežím a svépomoci je konec."; } },
};
const DIET_GIFT = {
  slechta: { t: "Dary pánům", cost: s => ({ gold: 120 + clanProvs(s, s.player).length * 6 }) },
  duchovni: { t: "Nadace klášterům", cost: s => ({ gold: 90 + clanProvs(s, s.player).length * 5 }) },
  mestane: { t: "Potvrzení městských výsad", cost: () => ({ prestige: 25 }) },
  sedlaci: { t: "Obilí ze sýpek", cost: s => ({ grain: 150 + clanProvs(s, s.player).length * 15 }) },
};
function dietOdds(s, ev, e) { const L = leaderOf(s, s.player); return clamp((P(s).estates[e] - 15) / 80 + DIET_ASK[ev.ask].bias[e] / 100 + (ev.gifts && ev.gifts[e] ? 0.35 : 0) + (L ? st(L, "roz") - 50 : 0) / 400, 0.03, 0.97); }
function dietGift(s, ev, e) { const C = P(s), c = DIET_GIFT[e].cost(s); for (const [k, v] of Object.entries(c)) C[k] -= v; ev.gifts = ev.gifts || {}; ev.gifts[e] = true; C.estates[e] = Math.min(100, C.estates[e] + 4); ev.keep = true; return ""; }
const dietCanPay = (s, e) => Object.entries(DIET_GIFT[e].cost(s)).every(([k, v]) => P(s)[k] >= v);
const COSTN = { gold: "zl", grain: "obilí", prestige: "prestiže" };
function dietVote(s, ev) {
  ev.votes = {}; for (const e of ESTATE_IDS) ev.votes[e] = chance(s, dietOdds(s, ev, e)); const yes = ESTATE_IDS.filter(e => ev.votes[e]).length; ev.keep = true;
  // při rovnosti rozhoduje panovník: 2 ze 4 stačí jen vládci s prestiží aspoň 300
  ev.pass = yes >= 3 || yes === 2 && P(s).prestige >= 300;
  if (ev.pass) { ev.res = DIET_ASK[ev.ask].e(s); for (const e of ESTATE_IDS) if (!ev.votes[e]) mod(s, e, -6, 12, "Přehlasováni na sněmu"); }
  else { P(s).prestige = Math.max(0, P(s).prestige - 10); ev.res = "Sněm návrh odmítl. Prestiž −10."; }
  log(s, `Zemský sněm – ${DIET_ASK[ev.ask].n}: ${yes} ze 4 stavů pro. ${ev.res}`, "politika", [s.player]); return "";
}
function dietTick(s) { const C = P(s); if (!C.alive || !C.estates || clanProvs(s, s.player).length < 3) return; if (s.flags.snem == null) s.flags.snem = s.turn + 10; if (s.turn >= s.flags.snem && !enemiesOf(s, s.player).some(e => s.provs[C.capital] && s.provs[C.capital].siege)) { s.flags.snem = s.turn + 30; s.events.push({ id: "_snem" }); } }

function intrigueTick(s) { giantTick(s); if (!P(s).alive) return; rivalTick(s); dietTick(s); }
