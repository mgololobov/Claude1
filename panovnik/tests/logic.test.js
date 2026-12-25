// Testy herní logiky: node --test tests/*.test.js
const test = require("node:test"), assert = require("node:assert");
const { load } = require("./harness");
const E = load();

function finite(o, p = "s") { if (typeof o === "number") { if (!Number.isFinite(o)) throw new Error("nekonečné číslo: " + p); return; } if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) finite(v, p + "." + k); }
function resolveAll(s) { let n = 0; while (s.events.length && n++ < 50) { const v = E.eventView(s, s.events[0]); const c = v.ch.find(x => x.ok); assert.ok(c, "událost bez dostupné volby: " + s.events[0].id); E.resolveEvent(s, 0, c.i); } }
function play(s, months) { for (let i = 0; i < months && !(s.over && !s.over.cont); i++) { resolveAll(s); const e = E.endTurn(s); if (e && !(s.over && !s.over.cont)) throw new Error(e); } }

test("nový svět roku 1256", () => {
  const s = E.newGame({ seed: 1 });
  assert.equal(Object.keys(s.provs).length, 105);
  assert.equal(E.aliveClans(s).length, 29);
  assert.equal(E.leaderOf(s, "premysl").n, "Přemysl Otakar II.");
  assert.equal(E.clanProvs(s, "premysl").length, 18);
  for (const p of Object.values(s.provs)) { assert.ok(p.nb.length >= 1, p.id + " bez sousedů"); for (const n of p.nb) assert.ok(s.provs[n].nb.includes(p.id), "nesouměrní sousedé " + p.id + "–" + n); }
  // mapa je souvislá
  const seen = new Set(["praha"]), q = ["praha"]; while (q.length) for (const n of s.provs[q.shift()].nb) if (!seen.has(n)) { seen.add(n); q.push(n); }
  assert.equal(seen.size, 105, "mapa není souvislá");
  for (const c of E.aliveClans(s)) assert.ok(E.leaderOf(s, c.id), "rod bez hlavy: " + c.id);
  assert.ok(E.clanBudget(s, "premysl").net > 0);
});

test("rozkazy vazalům", () => {
  const s = E.newGame({ seed: 2 }); const C = E.P(s); C.gold = 5000;
  const offs = E.officersIn(s, "praha").filter(c => c.id !== C.leader);
  const a0 = s.provs.praha.agri;
  assert.equal(E.doCmd(s, "premysl", offs[0].id, "zemedelstvi"), null);
  assert.ok(s.provs.praha.agri > a0);
  assert.ok(E.doCmd(s, "premysl", offs[0].id, "obchod"), "druhý rozkaz v měsíci nesmí projít");
  const m0 = E.men(s.provs.praha.troops);
  assert.equal(E.doCmd(s, "premysl", offs[1].id, "nabor", "pesi", 300), null);
  assert.equal(E.men(s.provs.praha.troops), m0 + 300);
  assert.equal(E.doCmd(s, "premysl", C.leader, "stavba", "klaster"), null);
  assert.ok(s.provs.praha.build);
  for (let i = 0; i < 8; i++) { resolveAll(s); E.endTurn(s); }
  assert.ok(s.provs.praha.b.klaster >= 1, "klášter se dostavěl");
});

test("válka: tažení, obléhání a dobytí hradu", () => {
  const s = E.newGame({ seed: 3 }); const C = E.P(s); C.gold = 5000; C.grain = 9000;
  s.provs.pasov.troops = { pesi: 100, strelci: 0, jizda: 0, zoldneri: 0 }; s.clans.pasov.gold = 0;
  assert.equal(E.declareWar(s, "premysl", "pasov", null), null);
  s.provs.krumlov.troops.pesi = 3000;
  const cmd = E.officersIn(s, "krumlov")[0] || E.officers(s, "premysl").find(c => c.loc === "krumlov");
  assert.ok(cmd, "velitel v Krumlovsku");
  const path = E.dispatch(s, "premysl", "krumlov", "pasov", { pesi: 2500 }, [cmd.id], 6);
  assert.equal(path, null);
  s.armies[s.armies.length - 1].siegeMode = "ztec";
  for (let i = 0; i < 8 && s.provs.pasov.owner !== "premysl"; i++) { s.clans.pasov.gold = 0; s.events = s.events.filter(e => e.id !== "_proposal"); resolveAll(s); E.endTurn(s); }
  assert.equal(s.provs.pasov.owner, "premysl", "Pasov dobyt");
  assert.ok(s.battles.length >= 1);
  assert.ok(!s.clans.pasov.alive, "biskupství zaniklo");
});

test("volba římského krále proběhne", () => {
  const s = E.newGame({ seed: 4 });
  play(s, 14);
  assert.ok(s.hre.lastElection, "volba proběhla");
  assert.equal(s.hre.lastElection.votes.length, 7);
});

test("dvacet let světa bez chyb (víc semínek a rodů)", () => {
  for (const [seed, clan] of [[11, "premysl"], [12, "habsburg"], [13, "krakov"]]) {
    const s = E.newGame({ seed, clan }); play(s, 240);
    finite({ clans: Object.values(s.clans).map(c => [c.gold, c.grain, c.prestige]), provs: Object.values(s.provs).map(p => [p.pop, p.loy, p.agri, p.com, E.men(p.troops)]) });
    const top = E.aliveClans(s).map(c => [c.house, E.clanProvs(s, c.id).length]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    console.log(`${clan}/${seed}: rok ${s.year}, rodů ${E.aliveClans(s).length}, bitev ${s.battles.length}, nejsilnější ${top.map(t => t.join(" ")).join(", ")}`);
    assert.ok(E.aliveClans(s).length >= 5);
  }
});

test("scénáře 1260 a 1273", () => {
  const a = E.newGame({ seed: 5, scen: 1260 });
  assert.equal(a.year, 1260); assert.ok(E.atWar(a, "premysl", "arpad"), "válka o Štýrsko");
  assert.equal(E.leaderOf(a, "velkopolsko").n, "Boleslav Pobožný");
  const b = E.newGame({ seed: 5, scen: 1273 });
  assert.equal(E.clanProvs(b, "premysl").length, 23, "Otakar drží Štýrsko a Korutany");
  assert.ok(!b.clans.sponheim.alive);
  assert.equal(E.leaderOf(b, "arpad").n, "Ladislav IV. Kumánský");
  assert.ok(Object.values(b.chars).some(c => c.n === "Václav" && c.cl === "premysl"), "syn Václav");
  assert.equal(b.hre.election, 9);
  for (const sc of [1256, 1260, 1273]) assert.ok(E.scenarioClans(sc).length >= 15);
});

test("osobně vedená bitva kolo po kole", () => {
  const s = E.newGame({ seed: 6 }); s.events = [];
  E.declareWar(s, "premysl", "wittL", null); s.events = [];
  const cmd = E.officersIn(s, "plzen")[0]; s.provs.plzen.troops.pesi = 3000;
  assert.equal(E.dispatch(s, "premysl", "plzen", "rezno", { pesi: 2500 }, [cmd.id], 6), null);
  const a = s.armies.find(x => x.cl === "premysl"); a.manual = true; a.tac = "klin";
  // nepřátelské vojsko do stejného kraje
  s.armies.push({ id: "aX", cl: "wittL", t: { pesi: 1500, strelci: 300, jizda: 100, zoldneri: 0 }, cmds: [], loc: "plzen", to: "plzen", path: [], grain: 100, train: 40, morale: 80, mode: "utok", siegeMode: "obleh", from: "rezno" });
  a.path = []; a.loc = "plzen";
  E.endTurn(s);
  const ev = s.events.find(e => e.id === "_battle"); assert.ok(ev, "čeká bitva");
  let n = 0; while (s.pend[ev.bid] && n++ < 10) { const v = E.eventView(s, ev); const i = s.events.indexOf(ev); E.resolveEvent(s, i, v.ch.findIndex(c => c.t === "Útok celou silou")); }
  assert.ok(!s.pend[ev.bid], "bitva skončila"); assert.ok(!s.events.includes(ev));
  assert.ok(s.battles[0].rounds.length >= 1 && s.battles[0].rounds[0][4] === "utok");
});

test("sestavy mění výsledek bitvy", () => {
  const s = E.newGame({ seed: 8 }); let klin = 0, sik = 0;
  for (let i = 0; i < 40; i++) {
    const side = tac => ({ cl: "premysl", t: { pesi: 1000, strelci: 200, jizda: 400, zoldneri: 0 }, train: 50, morale: 80, cmds: [], def: false, ter: "n", tac });
    const foe = tac => ({ cl: "arpad", t: { pesi: 1600, strelci: 350, jizda: 100, zoldneri: 0 }, train: 50, morale: 80, cmds: [], def: false, ter: "n", tac });
    if (E.battle(s, side("klin"), foe("strelci"), "brno", "bitva").aWins) klin++;
    if (E.battle(s, side("klin"), foe("sik"), "brno", "bitva").aWins) sik++;
  }
  assert.ok(klin > sik + 10, `klín proti střelcům ${klin}× vs. proti šiku ${sik}×`);
});

test("obchodní cesty, Hanza, úřady, tatarský vpád", () => {
  const s = E.newGame({ seed: 9 });
  assert.ok(E.routeIncomeProv(s, s.provs.viden) > 0, "Vídeň leží na Podunajské cestě");
  const before = E.routeState(s, E.ROUTES.find(r => r.id === "dunaj"));
  E.declareWar(s, "premysl", "arpad", null);
  assert.ok(E.routeState(s, E.ROUTES.find(r => r.id === "dunaj")) < before, "válka přeruší cestu");
  s.clans.pomorany.gold = 1000; s.provs.stetin.b.mesto = 1; assert.equal(E.joinHanza(s, "pomorany", "stetin"), null); assert.ok(s.provs.stetin.hanza);
  const c = E.officers(s, "premysl").find(x => x.id !== s.clans.premysl.leader); assert.equal(E.setOffice(s, "premysl", "komori", c.id), null); assert.ok(E.officeVal(s, "premysl", "komori") > 0);
  assert.ok(E.loyBreakdown(s, s.provs.praha).rows.length >= 3); assert.ok(E.offLoyBreakdown(s, c).rows.length >= 3);
  const pop = s.provs.halic.pop; s.events = []; E.mongolRaid(s, ["halic", "lvov"]); assert.ok(s.provs.halic.pop < pop);
  const t = E.newGame({ seed: 9, clan: "krakov" }); t.events = []; E.mongolRaid(t, ["krakov"]); assert.ok(t.events.some(e => e.id === "_tatari"), "hráč dostane volbu");
});

test("sňatek s věnem", () => {
  const s = E.newGame({ seed: 10, clan: "habsburg" }); s.clans.habsburg.rel.wurttemberg = 80; s.clans.wurttemberg.rel.habsburg = 80;
  const kid = Object.values(s.chars).find(c => c.n === "Matylda Habsburská"); kid.by = 1236; kid.st = "fam";
  const envoy = E.officers(s, "habsburg")[0];
  const n0 = E.clanProvs(s, "habsburg").length;
  E.diplomacy(s, "habsburg", envoy, "wurttemberg", "snatek_veno");
  assert.equal(E.clanProvs(s, "habsburg").length, n0 - 1, "kraj odešel jako věno");
  assert.ok(kid.spouse);
});

test("EU: body vlády, stabilita, rozvoj, začlenění, ideje, úkoly", () => {
  const s = E.newGame({ seed: 21 }); const C = s.clans.premysl; s.events = [];
  const mp0 = C.mp.adm; E.endTurn(s); s.events = []; assert.ok(C.mp.adm > mp0, "body přibývají");
  C.mp = { adm: 900, dip: 900, mil: 900 };
  const a0 = s.provs.plzen.agri; assert.equal(E.develop(s, "premysl", "plzen", "adm"), null); assert.equal(s.provs.plzen.agri, a0 + 4);
  const st0 = C.stab; assert.equal(E.raiseStab(s, "premysl"), null); assert.equal(C.stab, st0 + 1);
  assert.equal(E.buyIdea(s, "premysl", "sprava"), null); assert.ok(C.ideas.komora);
  s.provs.plzen.cores = []; assert.ok(E.overext(s, "premysl") > 0); assert.equal(E.startCore(s, "premysl", "plzen"), null);
  for (let i = 0; i < 7; i++) { s.events = []; E.endTurn(s); } assert.ok(s.provs.plzen.cores.includes("premysl"), "kraj začleněn");
  assert.ok(E.missionsFor(s, "premysl").some(m => m.id === "styrsko"));
});

test("EU: záminka, okupace, válečné skóre a mírová smlouva", () => {
  const s = E.newGame({ seed: 22 }); s.events = [];
  assert.equal(E.cbAgainst(s, "premysl", "wittL"), "zadna");
  s.clans.premysl.claims.landshut = s.turn + 100; assert.equal(E.cbAgainst(s, "premysl", "wittL"), "narok");
  const stab = s.clans.premysl.stab; E.declareWar(s, "premysl", "wittL", null); assert.equal(s.clans.premysl.stab, stab, "s nárokem stabilita neklesá");
  const army = { id: "aT", cl: "premysl", t: { pesi: 3000 }, cmds: [], loc: "straubing", path: [], grain: 100, train: 50, morale: 90 };
  s.armies.push(army); E.occupy(s, army, s.provs.straubing);
  assert.equal(s.provs.straubing.occ, "premysl"); assert.equal(s.provs.straubing.owner, "wittL");
  assert.ok(E.warScore(s, "premysl", "wittL") > 0);
  const items = E.peaceItems(s, "premysl", "wittL"); const kraj = items.find(i => i.t === "kraj" && i.pid === "straubing"); assert.ok(kraj);
  E.applyPeace(s, "premysl", "wittL", [kraj]);
  assert.equal(s.provs.straubing.owner, "premysl"); assert.ok(!E.atWar(s, "premysl", "wittL"));
  assert.ok(!s.provs.straubing.cores.includes("premysl"), "nový kraj není začleněn");
});

test("Herní nápady: činy, turnaj, mor a karanténa, velká díla, zakázky", () => {
  const s = E.newGame({ seed: 31 }); const C = s.clans.premysl; s.events = []; C.gold = 20000;
  const pr0 = C.prestige; assert.equal(E.doDeed(s, "hostina"), null); assert.ok(C.prestige > pr0);
  assert.ok(E.doDeed(s, "soud"), "jen jeden čin za měsíc");
  s.events = []; E.endTurn(s); s.events = [];
  assert.equal(E.doDeed(s, "turnaj"), null); const ev = s.events.find(e => e.id === "_joust");
  if (ev) { for (let i = 0; i < 6 && !ev.done; i++) E.joustPass(s, ev, "stit"); assert.ok(ev.done, "klání skončí"); }
  const p = s.provs.plzen; p.plague = 5; assert.equal(E.quarantine(s, "premysl", "plzen"), null); assert.ok(p.quar > s.turn);
  for (let i = 0; i < 6; i++) E.plagueTick(s); assert.equal(p.plague, 0, "mor ustane"); assert.ok(p.immune > s.turn);
  s.provs.praha.b.klaster = 1; assert.equal(E.startWork(s, "premysl", "katedrala", "praha"), null);
  C.works.katedrala.left = 1; s.events = []; E.endTurn(s); assert.ok(C.works.katedrala.done, "katedrála dostavěna");
  s.contracts = [{ id: "kX", from: "Test", g: "kone", qty: 10, reward: 500, until: s.turn + 5, accepted: false }];
  assert.ok(E.deliverContract(s, "kX")); assert.equal(E.acceptContract(s, "kX"), null);
  C.kone = 50; const g0 = C.gold; assert.equal(E.deliverContract(s, "kX"), null); assert.equal(C.gold, g0 + 500); assert.equal(s.contracts.length, 0);
  assert.equal(E.dispName({ n: "Václav", epi: "Dobrý" }), "Václav Dobrý");
});

test("Objevy, výpravy, pokladnice a historické události", () => {
  const s = E.newGame({ seed: 41 }); const C = s.clans.premysl; s.events = []; C.gold = 5000;
  assert.ok(E.TECH_IDS.length >= 32); assert.ok(!E.techAvail(s, "premysl", "prach"), "střelný prach až od 1330");
  const c = E.expCandidates(s, "premysl")[0]; assert.ok(c);
  assert.equal(E.startExpedition(s, "premysl", "benatky", c.id), null); assert.equal(c.st, "exp");
  assert.ok(E.startExpedition(s, "premysl", "benatky", c.id), "stejný cíl dvakrát nelze");
  C.exps[0].back = s.turn; s.rng = 12345; E.expeditionTick(s);
  assert.ok(c.st === "off" || c.st === "dead"); assert.ok(s.events.some(e => e.id === "_exp"));
  assert.ok(/pokladnice/.test(E.addTreasure(s, "premysl", "astrolab"))); assert.ok(E.hasTrea(s, "premysl", "astrolab"));
  const p0 = C.res.pts; E.discoverTick(s); assert.ok(C.res.pts > p0, "astroláb přidává učenost");
  E.addCourt(s, "premysl", "lekar"); assert.ok(E.hasCourt(s, "premysl", "lekar"));
  C.techs.urbar = true; const g0 = E.provGold(s, s.provs.praha); delete C.techs.urbar; assert.ok(g0 > E.provGold(s, s.provs.praha), "urbáře zvyšují zlato");
  s.events = []; s.year = 1291; s.month = 4; E.discoverTick(s); assert.ok(s.events.some(e => e.id === "_hist" && e.k === "akkon"));
  for (const [id, D] of Object.entries(E.EVENTS)) { if (D.c && !D.c(s)) continue; const ev = Object.assign({ id }, D.init ? D.init(s) : {}); if ("pid" in ev && !ev.pid) continue; const v = E.eventView(s, ev); assert.ok(v.ch.length && typeof v.txt === "string", id); }
});

test("Zákony, cena výzkumu, počasí, spiknutí, kostky a řetězové události", () => {
  const s = E.newGame({ seed: 51 }); const C = s.clans.premysl; s.events = []; C.gold = 5000; C.prestige = 500;
  assert.ok(Object.keys(E.LAWS).length >= 12); E.realmTick(s); assert.equal(C.laws.skoly, 0);
  assert.equal(E.setLaw(s, "skoly", 2), null); assert.equal(E.clanBudget(s, "premysl").ex.skoly, 25);
  assert.ok(E.estateTarget(s, "duchovni").rows.some(r => /Školy/.test(r[0])));
  const c0 = E.techCost(s, "premysl", "pluh"); C.techs.cechy = true; C.techs.kuse = true; assert.ok(E.techCost(s, "premysl", "pluh") > c0, "výzkum zdražuje");
  s.weather = null; E.rollWeather(s); assert.ok(E.WEATHER[s.weather.t]);
  const v = E.officers(s, "premysl").find(c => c.id !== C.leader && !c.dyn); v.loy = 20;
  s.plots = [{ id: "plX", lead: v.id, m: [v.id], str: 10, goal: "kradez", known: true }];
  assert.equal(E.crushPlot(s, "plX", "sledovat").length > 0, true); assert.ok(s.plots[0].str < 10);
  assert.ok(E.crushPlot(s, "plX", "zatknout")); assert.equal(v.st, "wand"); assert.equal(s.plots.length, 0);
  const ev = { id: "_kostky", cid: null, round: 0, won: 0 }; const g0 = C.gold; E.dicePlay(s, ev, 60); assert.equal(ev.me.length, 3); assert.ok([g0 - 60, g0, g0 + 60].includes(C.gold));
  assert.ok(E.diceScore([6, 6, 6]) > E.diceScore([6, 6, 5]) && E.diceScore([1, 1, 2]) > E.diceScore([6, 5, 4]));
  E.later(s, s.turn + 2 - s.turn, { id: "_dedic2", ok: true }); let got = false; for (let i = 0; i < 3 && !got; i++) { s.events = []; E.endTurn(s); got = s.events.some(e => e.id === "_dedic2"); } assert.ok(got, "odložená událost přišla");
});

test("vzpoura a úděl založí úplný rod, hra běží dál", () => {
  let founded = 0;
  for (let seed = 1; seed < 9; seed++) { const s = E.newGame({ seed }); const p = E.clanProvs(s, "arpad").find(q => q.lord && !s.chars[q.lord].dyn && q.id !== s.clans.arpad.capital);
    E.vassalRevolt(s, s.chars[p.lord]); if (Object.values(s.clans).some(c => c.rebel)) founded++; play(s, 3); finite(s); }
  assert.ok(founded >= 1);
  const s = E.newGame({ seed: 3 }); const son = E.officers(s, "arpad").find(c => c.id !== s.clans.arpad.leader); E.appanage(s, "arpad", son); assert.ok(s.clans[son.cl].mp); play(s, 3);
  const old = E.newGame({ seed: 4 }); delete old.clans.wettin.mp; delete old.clans.wettin.claims; play(old, 2); // oprava starší uložené hry
});

test("rozpad velké říše po smrti vládce", () => {
  let n = 0; for (let seed = 1; seed < 9; seed++) { const s = E.newGame({ seed }); const id = E.partition(s, "arpad"); if (!id) continue; n++; assert.ok(E.clanProvs(s, id).length >= 3); assert.equal(E.clanProvs(s, id).length + E.clanProvs(s, "arpad").length, 18); assert.ok(E.leaderOf(s, "arpad") && E.leaderOf(s, id)); assert.notEqual(s.clans.arpad.leader, s.clans[id].leader); play(s, 4); finite(s); }
  assert.ok(n >= 1); assert.equal(E.partition(E.newGame({ seed: 1 }), "premysl"), null, "hráčova říše se sama nerozpadne");
});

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
