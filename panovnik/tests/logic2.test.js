// Testy herní logiky, 2. díl (díly běží souběžně): node --test tests/*.test.js
const test = require("node:test"), assert = require("node:assert");
const { load } = require("./harness");
const E = load();

function finite(o, p = "s") { if (typeof o === "number") { if (!Number.isFinite(o)) throw new Error("nekonečné číslo: " + p); return; } if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) finite(v, p + "." + k); }
function resolveAll(s) { let n = 0; while (s.events.length && n++ < 50) { const v = E.eventView(s, s.events[0]); const c = v.ch.find(x => x.ok); assert.ok(c, "událost bez dostupné volby: " + s.events[0].id); E.resolveEvent(s, 0, c.i); } }
function play(s, months) { for (let i = 0; i < months && !(s.over && !s.over.cont); i++) { resolveAll(s); const e = E.endTurn(s); if (e && !(s.over && !s.over.cont)) throw new Error(e); } }



test("intriky, sok a zemský sněm", () => {
  for (const k of Object.keys(E.INTRIGUES)) for (let seed = 1; seed < 7; seed++) { const s = E.newGame({ seed }); const C = E.P(s); C.gold = 5000; const a = E.officers(s, "premysl").find(c => c.id !== C.leader && !c.army);
    assert.equal(E.doIntrigue(s, "arpad", k, a.id), null, k); assert.equal(C.gold <= 5000 - E.INTRIGUES[k].cost, true); assert.ok(E.doIntrigue(s, "arpad", k, a.id), "druhá hned nejde"); play(s, 1); finite(s); }
  const s = E.newGame({ seed: 5 }), C = E.P(s), a = E.officers(s, "premysl").find(c => c.id !== C.leader); const c0 = E.intrigueChance(s, "premysl", "arpad", "zhar", a); E.setSpyNet(s, 3); assert.ok(E.intrigueChance(s, "premysl", "arpad", "zhar", a) > c0); assert.equal(E.clanBudget(s, "premysl").ex.zvedove, 60);
  s.rival = { id: "arpad", since: 0, p0: 18 }; s.events = []; for (let i = 0; i < 12; i++) E.rivalStrike(s, "arpad"); assert.equal(s.events.length, 12); resolveAll(s); finite(s);
  s.rival = { id: "arpad", since: 0, p0: 99 }; E.rivalTick(s); assert.equal(s.rival, null, "zlomený sok"); s.events = [{ id: "_snem" }];
  C.gold = C.grain = 5000; E.resolveEvent(s, 0, 0); assert.equal(s.events[0].ask, "berne"); const o0 = E.dietOdds(s, s.events[0], "slechta"); E.resolveEvent(s, 0, 0); assert.ok(E.dietOdds(s, s.events[0], "slechta") > o0);
  const v = E.eventView(s, s.events[0]); E.resolveEvent(s, 0, v.ch.length - 1); assert.ok(s.events[0].res); resolveAll(s); assert.equal(s.events.length, 0);
});

test("událost jde zavřít i bez peněz", () => {
  const s = E.newGame({ seed: 6 }); E.P(s).gold = 0; E.P(s).grain = 0; E.P(s).prestige = 0;
  for (const [id, D] of Object.entries(E.EVENTS)) { let ev; try { ev = Object.assign({ id }, D.init ? D.init(s) : {}); if ("pid" in ev && !ev.pid) continue; if (D.c && !D.c(s)) continue; } catch (e) { continue; } assert.ok(E.eventView(s, ev).ch.some(c => c.ok), id); }
});

test("po pádu rodu nečekané události hru neshodí", () => {
  const s = E.newGame({ seed: 7 }); const evs = [];
  for (const [id, D] of Object.entries(E.EVENTS)) { if (D.c && !D.c(s)) continue; const ev = Object.assign({ id }, D.init ? D.init(s) : {}); if ("pid" in ev && !ev.pid) continue; evs.push(ev); }
  assert.ok(evs.length > 20);
  for (const p of E.clanProvs(s, "premysl")) E.transferProv(s, p.id, "arpad", "test"); E.P(s).alive = false; E.P(s).capital = null;
  for (const ev of evs) { s.events = [ev]; assert.equal(E.eventView(s, ev).ch.length, 1, ev.id); assert.equal(E.resolveEvent(s, 0, 0), null, ev.id); assert.equal(s.events.length, 0, ev.id); }
});

const drain = s => { let k = 0; while (s.events.length && k++ < 80) { const e = s.events[0], v = E.eventView(s, e); assert.ok(typeof v.txt === "string" && !/undefined|NaN/.test(v.t + v.txt + v.ch.map(c => c.t).join()), e.id + ": " + v.t + v.txt); const c = v.ch.filter(x => x.ok); assert.ok(c.length, e.id); E.resolveEvent(s, 0, c[k % c.length].i); } assert.equal(s.events.length, 0); };

test("pokladna: ztráty, dvůr, zvelebení, koupě země", () => {
  const s = E.newGame({ seed: 11 }), C = E.P(s); s.events = []; C.gold = 1000; assert.equal(E.clanBudget(s, "premysl").ex.ztraty, undefined); C.gold = 40000; assert.ok(E.clanBudget(s, "premysl").ex.ztraty > 200);
  const d0 = E.clanBudget(s, "premysl").ex.dvur; assert.equal(E.setCourt(s, 3), null); assert.ok(E.clanBudget(s, "premysl").ex.dvur > d0); assert.ok(E.setCourt(s, 1), "jednou za rok");
  const c0 = E.improveCost(s, "premysl", "praha"), m0 = s.provs.praha.comMax; assert.equal(E.improve(s, "premysl", "praha", "cesty"), null); s.provs.praha.siege = null; for (let i = 0; i < 9; i++) E.treasuryTick(s); assert.equal(s.provs.praha.comMax, m0 + 12); assert.ok(E.improveCost(s, "premysl", "praha") > c0);
  const p = E.landOffers(s).find(q => q.id !== s.clans[q.owner].capital && E.clanProvs(s, q.owner).length >= 3), o = p.owner; assert.ok(E.canBuyLand(s, p.id)); E.addRel(s, "premysl", o, 120); s.clans[o].gold = 100; s.wars = []; C.gold = 60000;
  assert.equal(E.buyLand(s, p.id), null); assert.equal(p.owner, "premysl"); assert.ok(s.clans[o].gold > 1000); assert.ok(E.canBuyLand(s, E.landOffers(s)[0].id)); play(s, 3); finite(s);
});

test("lapkové, roty a úroda", () => {
  const s = E.newGame({ seed: 12 }), C = E.P(s), p = s.provs.praha; C.gold = 9000; const g0 = E.provGold(s, p); E.addBand(s, p, 80); assert.ok(E.provGold(s, p) < g0); p.troops.pesi = 3000;
  assert.equal(E.doBandits(s, "praha", "vyhnat"), null); assert.ok(p.band < 80); assert.ok(E.doBandits(s, "praha", "vyhnat")); s.turn++; p.band = 50; const z = p.troops.zoldneri; assert.equal(E.doBandits(s, "praha", "najmout"), null); assert.equal(p.troops.zoldneri, z + 400);
  E.companyTick(s); const o = s.compOffers[0], z1 = p.troops.zoldneri; assert.equal(E.hireCompany(s, o.id, "praha"), null); assert.equal(p.troops.zoldneri, z1 + o.men); C.gold = 0; s.events = []; E.companyTick(s); assert.equal(C.comps.length, 0); assert.ok(p.band > 0 || Object.values(s.provs).some(q => q.band)); drain(s);
  C.gold = 5000; E.harvestRoll(s); const hv = Object.values(s.provs).map(q => q.hv); assert.ok(Math.min(...hv) < 0.9 && Math.max(...hv) > 1.05); s.events = [{ id: "_neuroda", ps: ["praha"] }, { id: "_hojnost", ps: ["praha"] }]; drain(s); finite(s);
});

test("města, smlouvy a karavany", () => {
  const s = E.newGame({ seed: 13 }), C = E.P(s), p = s.provs.praha; C.gold = 9000; s.events = []; const cap0 = E.comCap(s, p), g0 = E.provGold(s, p);
  assert.equal(E.setSpec(s, "premysl", "praha", "sukno"), null); assert.ok(E.provGold(s, p) > g0); assert.ok(E.setSpec(s, "premysl", "praha", "trhy"), "tři roky nelze měnit"); p.specM = 40; assert.equal(E.specLv(p), 2);
  p.b.predmesti = 5; assert.equal(E.comCap(s, p), cap0 + 50); p.build = null; const c5 = E.buildCost(s, "premysl", "predmesti", p); p.b.predmesti = 30; assert.ok(E.buildCost(s, "premysl", "predmesti", p) > c5); assert.equal(E.buildDirect(s, "premysl", "praha", "predmesti"), null);
  E.addRel(s, "premysl", "arpad", 150); s.wars = []; assert.equal(E.signTreaty(s, "arpad"), null); assert.ok(E.clanBudget(s, "premysl").inc.smlouvy > 0); assert.equal(E.sendCaravan(s, "lubek", 500, 1), null); for (let i = 0; i < 4; i++) E.townTick(s); assert.ok(s.events.some(e => e.id === "_karavana")); drain(s); finite(s);
});

test("objezd země, kratochvíle, nemoci a epidemie", () => {
  const s = E.newGame({ seed: 14 }), C = E.P(s); C.gold = 9000; s.events = []; const st = E.clanProvs(s, "premysl").filter(p => p.id !== C.capital && E.ownPath(s, C.capital, p.id)).slice(0, 3).map(p => p.id);
  assert.equal(E.startTrip(s, st), null); assert.ok(E.doDeed(s, "hostina"), "na cestě nelze"); for (let i = 0; i < 30 && C.trip; i++) E.tripTick(s); assert.equal(C.trip, null); assert.equal(s.events.filter(e => e.id === "_zastavka").length, 3); drain(s);
  for (const k of Object.keys(E.DEEDS)) { C.deedTurn = -1; C.deedCd = {}; C.pil = null; C.gold = 9000; assert.equal(E.doDeed(s, k), null, k); s.events = s.events.filter(e => e.id !== "_joust"); drain(s); }
  C.pil = null; E.pilgrimage(s, "rim"); for (let i = 0; i < 6; i++) E.pilgrimTick(s); assert.equal(C.pil, null); drain(s);
  const L = E.leaderOf(s, "premysl"); L.ill = null; L.hp = 90; E.fallIll(s, L, "horecka"); assert.ok(s.events.some(e => e.id === "_onemocnel")); drain(s); for (let i = 0; i < 40 && L.ill; i++) { s.turn++; E.cure(s, L.id, "lekar"); } assert.equal(L.ill, null);
  const p = s.provs.praha; p.plague = 0; for (const k of Object.keys(E.EPI)) { p.epi = null; p.epiFree = 0; assert.ok(E.startEpi(s, p, k)); s.events = [{ id: "_epidemie", pid: "praha", k }]; drain(s); } p.quar = 0; for (let i = 0; i < 20; i++) E.epidemicTick(s); finite(s);
});

test("texty všech událostí jsou v pořádku", () => {
  const s = E.newGame({ seed: 15 }), C = E.P(s); C.gold = C.grain = 9000; C.prestige = 900; s.turn = 60; let n = 0;
  for (const [id, D] of Object.entries(E.EVENTS)) for (let m = 0; m < 12; m++) { s.month = m; s.year = 1270; if (D.c && !D.c(s)) continue; const ev = Object.assign({ id }, D.init ? D.init(s) : {}); if ("pid" in ev && !ev.pid) break; if (D.pre) D.pre(s, ev); s.events = [ev]; drain(s); n++; break; }
  assert.ok(n > 45, "událostí " + n);
});

test("družina, sbírky, vzpomínky a výchova", () => {
  const s = E.newGame({ seed: 16 }), C = E.P(s); C.gold = 9000; s.events = [];
  for (const r of Object.keys(E.RETINUE)) assert.equal(E.hireRet(s, r, 0), null); assert.ok(E.retCost(s) > 30); assert.equal(E.clanBudget(s, "premysl").ex.druzina, E.retCost(s)); assert.ok(E.hireRet(s, "straz", 0)); for (const k of ["plat", "zrada", "stari", "napad"]) { s.events.push({ id: "_druzina", r: "straz", k }); drain(s); }
  for (const k of Object.keys(E.TROPHY)) E.addColl(s, "trof", k, 50); assert.equal(E.setLv(s, "trof"), 2); for (const k of Object.keys(E.HOLYITEMS)) E.addColl(s, "svate", k); assert.equal(E.setLv(s, "svate"), 2);
  assert.equal(E.orderArt(s, "kodex"), null); assert.ok(E.orderArt(s, "socha")); for (let i = 0; i < 8; i++) E.artTick(s); assert.ok(E.setOf(s, "umeni").kodex);
  const c = E.officers(s, "premysl").find(x => !x.dyn && x.id !== C.leader), v0 = E.offLoyBreakdown(s, c).val; E.remember(s, c, C.leader, "krivda", -16, "zkouška"); assert.ok(E.offLoyBreakdown(s, c).val < v0 || v0 === 0); s.events = [{ id: "_krivda", cid: c.id }, { id: "_pritel", cid: c.id }, { id: "_romance", n: "Jitka" }, { id: "_levobocek", n: "Jitka" }]; drain(s);
  const kid = E.bornBastard(s, "Jitka"); for (const k of Object.keys(E.CHILD)) for (const sex of ["m", "f"]) { kid.sex = sex; s.events = [{ id: "_dite", cid: kid.id, k }]; const v = E.eventView(s, s.events[0]); assert.ok(!/[{}]/.test(v.txt + v.ch.map(x => x.t).join()), v.txt); drain(s); } kid.sex = "m";
  s.pope.op.premysl = 40; assert.equal(E.legitimize(s, kid.id), null); assert.equal(kid.dyn, 1); finite(s);
});

test("dědictví, strany, biskupové, manželka, cíle a kronika", () => {
  const s = E.newGame({ seed: 17 }), C = E.P(s); C.gold = 9000; s.events = []; for (let i = 0; i < 20; i++) { E.houseTick(s); s.turn++; } drain(s); assert.ok(C.party.valecna >= 0); assert.ok(E.seesOf(s).length >= 1);
  const c = E.officers(s, "premysl").find(x => !x.dyn && x.id !== C.leader); for (const k of Object.keys(E.PARTIES)) { s.events.push({ id: "_strana", k, cid: c.id }); drain(s); } for (const k of ["kral", "papez", "kapitula"]) E.setBishop(s, "praha", k, "Jan"); s.events = [{ id: "_biskup", pid: "praha", c: ["kral", "papez", "kapitula"].map(k => ({ k, n: "Jan" })) }]; drain(s);
  if (E.queenOf(s)) { for (const a of Object.keys(E.AGENDA)) { E.queenState(s).ag = a; for (const id of ["_kralprosba", "_kralrada", "_kralhadka"]) { s.events.push({ id, cid: E.queenOf(s).id }); drain(s); } } for (const k of Object.keys(E.QACT)) { s.turn++; C.queen.mood = 60; assert.equal(E.queenAct(s, k), null); } }
  assert.equal(E.pickGoal(s, "sbirka"), null); for (const k of Object.keys(E.TROPHY)) E.addColl(s, "trof", k, 9); E.goalTick(s); assert.equal(C.goals[0].done, 1); drain(s); for (const k of Object.keys(E.GOALS)) assert.ok(Number.isFinite(E.GOALS[k].v(s)), k);
  assert.ok(E.sagaText(s).length >= 1); c.xp = 20; assert.equal(E.vetLv(c), 3); const n0 = E.clanProvs(s, "premysl").length; const b = E.bornBastard(s, "Jitka"); b.st = "off"; b.by = s.year - 25; s.events = [{ id: "_uchazec", cid: b.id }]; E.eventView(s, s.events[0]); assert.match(E.civilWar(s, b.id), /válka/); assert.ok(E.clanProvs(s, "premysl").length < n0); s.events = []; play(s, 6); finite(s);
});

test("kronika vypráví po letech", () => {
  const H = ["Přemyslovci"], pr = t => E.parseSaga(t, H);
  assert.deepEqual([pr("Piastovci (opolští) (Vévodství opolsko-ratibořské) vyhlásili válku rodu Přemyslovci (České království) – koalice.")].map(x => [x.k, x.us, x.foe, x.why])[0], ["war", false, "Piastovci (opolští)", "koalice"]);
  const b = pr("Bitva – Opavsko: Přemyslovci (1569→1391) proti Piastovci (opolští) (858→377). Vítězí Přemyslovci. Jindřich Jasný padl, Ota zajat."); assert.equal(b.win, true); assert.equal(b.me, 1569); assert.deepEqual([b.dead, b.cap], [["Jindřich Jasný"], ["Ota"]]);
  const m = pr("Mír: Arpádovci a Přemyslovci – Arpádovci získávají: Vídeň, Kremže a Waldviertel, 68 zl."); assert.equal(m.win, false); assert.deepEqual(m.what, ["Vídeň", "Kremže a Waldviertel"]);
  const s = E.newGame({ seed: 18 }); play(s, 60); const B = E.sagaBook(s); assert.ok(B.length && B[0].years.length); for (const c of B) for (const y of c.years) assert.ok(y.txt && !/undefined|NaN|vyhlásili válku|→/.test(y.txt), y.txt);
});

test("pozdní scénáře 1311 a 1347", () => {
  for (const [scen, king, house] of [[1311, "Jan Lucemburský", "Lucemburkové"], [1347, "Karel IV.", "Lucemburkové"]]) {
    const s = E.newGame({ seed: 21, scen }), names = new Set(E.SCENARIOS[scen].add.map(a => a.n)); assert.equal(s.year, scen); assert.equal(E.leaderOf(s, "premysl").n, king); assert.equal(s.clans.premysl.house, house);
    for (const h of E.SCENARIOS[scen].add.filter(a => a.r === "leader")) assert.equal(E.leaderOf(s, h.cl).n, h.n);
    for (const c of Object.values(s.chars)) if (c.hist) assert.ok(names.has(c.n), "postava ze 13. století: " + c.n);
    for (const C of E.aliveClans(s)) { assert.ok(E.clanProvs(s, C.id).length, C.id); assert.equal(s.provs[C.capital].owner, C.id); assert.ok(E.officers(s, C.id).length, C.id); }
    play(s, 40); finite(s);
  }
  assert.equal(E.newGame({ seed: 1, scen: 1347 }).hre.kingClan, "premysl");
});

test("pomocníci a měsíční přehled", () => {
  const s = E.newGame({ seed: 22 }), C = E.P(s); C.gold = 2000; const b0 = E.clanBudget(s, "premysl").net;
  for (const k of Object.keys(E.HELPERS)) assert.equal(E.setHelper(s, k, true), null); assert.ok(E.setHelper(s, "nic", true)); assert.ok(Math.abs(E.clanBudget(s, "premysl").net - (b0 - E.helpPay(s))) < 0.11);
  C.res.cur = null; C.offices = {}; const out = E.helperTick(s); assert.ok(out.length >= 3); assert.ok(C.res.cur); assert.ok(C.gold >= 300);
  C.gold = 250; const g = C.gold; C.res.cur = null; E.helperTick(s); assert.equal(C.gold, g, "pomocníci sáhli do rezervy");
  play(s, 1); assert.ok(s.digest && s.digest.b.provs === 18); C.grain = 0; assert.ok(E.todoList(s).some(t => t.k === "obili" && t.sev === "bad"));
});

test("povahy, paměť a dopisy soupeřů", () => {
  const s = E.newGame({ seed: 23 }), C = E.P(s); C.gold = 5000; for (const c of E.aliveClans(s)) assert.ok(E.PERS[E.persOf(s, c.id)]); s.turn = 30;
  const before = E.pamSum(s, "wittL"); s.alliances[["premysl", "wittL"].sort().join("|")] = true; E.declareWar(s, "premysl", "wittL", null); assert.ok(E.pamSum(s, "wittL") < before - 10);
  for (const k of Object.keys(E.LETTERS)) for (let i = 0; i < E.LETTER_CH[k].length; i++) for (const from of ["krakov", "lehnice", "rad"]) {
    s.events = [{ id: "_dopis", k, from, foe: "habsburg", cid: s.clans[from].leader }]; const v = E.eventView(s, s.events[0]); assert.ok(!/undefined|NaN|null|\.\./.test(v.t + v.txt), v.txt); if (v.ch[i].ok) assert.equal(E.resolveEvent(s, 0, i), null);
  }
  E.pamTick(s); finite(s);
});

test("obléhání: podkop, dohoda, zrada i obrana", () => {
  const mk = (own, by) => { const s = E.newGame({ seed: 24 }); s.events = []; s.wars.push({ a: "premysl", b: "wittL", start: 0, cb: "pomoc", bs: 0 }); const p = s.provs[own]; p.troops = { pesi: 300, strelci: 100, jizda: 0, zoldneri: 0 }; const a = { id: "t1", cl: by, t: { pesi: 3000, strelci: 500, jizda: 200, zoldneri: 0 }, cmds: [], loc: own, to: own, path: [], grain: 900, train: 60, morale: 90, from: own, siegeMode: "obleh" }; s.armies.push(a); E.P(s).gold = 3000; E.P(s).grain = 3000; E.siegeTurn(s, a, p); return { s, a, p }; };
  let { s, a, p } = mk("rezno", "premysl"); assert.ok(p.siege); assert.equal(E.siegeAct(s, "t1", "podkop"), null); assert.ok(E.siegeAct(s, "t1", "vyjednat")); let br = 0; for (let i = 0; i < 30 && p.siege && !br; i++) { s.turn++; if (p.siege.mine == null && !p.siege.breach) E.siegeAct(s, "t1", "podkop"); p.siege.supply = 99; p.dur = 500; E.siegeTurn(s, a, p); br = p.siege && p.siege.breach; } assert.ok(br, "podkop nikdy nevyšel");
  ({ s, a, p } = mk("rezno", "premysl")); p.siege.pact = 1; const cap0 = s.provs.landshut.troops.pesi; E.siegeTurn(s, a, p); assert.equal(p.occ, "premysl"); assert.ok(s.provs.landshut.troops.pesi > cap0);
  ({ s, a, p } = mk("rezno", "premysl")); for (let i = 0; i < 60 && p.siege; i++) { s.turn++; E.P(s).gold = 500; E.siegeAct(s, "t1", "zrada"); } assert.equal(p.occ, "premysl"); finite(s);
  ({ s, a, p } = mk("plzen", "wittL")); for (const k of ["vypad", "zasoby", "opravit"]) { s.turn++; p.dur = 10; if (p.siege) assert.equal(E.siegeDef(s, "plzen", k), null); } s.events = []; if (p.siege) { s.events.push({ id: "_vydat", pid: "plzen", by: "wittL" }); E.resolveEvent(s, 0, 0); assert.equal(p.occ, "wittL"); } finite(s);
});

test("cizí zvěd: stopy vždy ukazují na viníka", () => {
  for (let seed = 30; seed < 36; seed++) {
    const s = E.newGame({ seed }), C = E.P(s); assert.ok(E.plantMole(s, "arpad")); const M = s.mole; M.known = 1; for (let i = 0; i < 40; i++) { s.turn++; C.gold = 900; E.moleSearch(s); } assert.ok(M.clues.length); assert.ok(E.moleLeft(s).includes(M.cid)); assert.ok(E.moleLeft(s).length < 6);
    const wrong = M.sus.find(x => x !== M.cid), l0 = s.chars[wrong].loy; E.moleAccuse(s, wrong); assert.ok(s.chars[wrong].loy < l0); s.turn++; s.events = []; assert.equal(E.moleTest(s, M.cid), null); E.moleTick(s); assert.equal(s.events[0].id, "_zvedproof"); s.events = []; E.moleAccuse(s, M.cid); E.resolveEvent(s, 0, seed % 3 === 1 ? 0 : 2); assert.equal(s.mole, null); finite(s);
  }
});

test("závěr hry se spočítá kdykoli", () => {
  for (const [scen, clan] of [[1256, "premysl"], [1273, "habsburg"], [1311, "arpad"], [1347, "krakov"]]) { const s = E.newGame({ seed: 40, scen, clan }); play(s, 30); const e = E.epilogue(s); assert.ok(e.rank && e.fate && Number.isFinite(e.score)); assert.ok(!/undefined|NaN/.test(e.txt.join())); }
  const s = E.newGame({ seed: 41 }); play(s, 3); E.P(s).alive = false; assert.ok(E.epilogue(s).title); for (const c of E.scenarioClans(1256)) assert.ok(E.fateOf(s, c.id), "chybí osud rodu " + c.id);
});
