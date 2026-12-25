// Cizí zvěd u dvora: podezřelí, stopy, falešná zpráva a obvinění.
// s.mole = { cl: kdo ho platí, cid: kdo to je, sus: podezřelí, out: vyloučení, clues: [{ t, ok: [id] }], since, known, test }

// Každý znak dělí podezřelé na dvě skupiny; stopa vždy platí pro skutečného zvěda.
const MOLE_SIGNS = [
  { k: "vek", f: (s, c) => age(s, c) >= 40, a: "Svědek viděl muže s prošedivělými vousy: je mu čtyřicet nebo víc.", b: "Svědek popsal mladého muže: ještě mu nebylo čtyřicet." },
  { k: "roz", f: (s, c) => st(c, "roz") >= 50, a: "Zachycený list psala zběhlá ruka: rozum aspoň 50.", b: "Zachycený list je plný chyb: rozum pod 50." },
  { k: "uda", f: (s, c) => st(c, "uda") >= 50, a: "Posel unikl díky muži, který dobře vládne mečem: udatnost aspoň 50.", b: "Neznámý při potyčce utekl a upustil dýku: udatnost pod 50." },
  { k: "spr", f: (s, c) => st(c, "spr") >= 50, a: "Kdosi upravil účty tak, že to poznal až komoří: správa aspoň 50.", b: "Podvržené účty byly neumělé: správa pod 50." },
  { k: "sidlo", f: (s, c) => c.loc === P(s).capital, a: "Zprávy odcházejí přímo ze sídla.", b: "Zprávy odcházejí z některého kraje mimo sídlo." },
  { k: "hod", f: (s, c) => c.rank >= 2, a: "Zvěd zná jednání užší rady: má vyšší hodnost.", b: "Zvěd zná jen to, co se říká v předsíni: má nízkou hodnost." },
  { k: "loy", f: (s, c) => c.loy >= 60, a: "Nikdo by to do něj neřekl: navenek patří k věrným (věrnost aspoň 60).", b: "Už dřív na tebe žehral (věrnost pod 60)." },
];
const moleLeft = s => (s.mole ? s.mole.sus.filter(id => !s.mole.out.includes(id) && s.mole.clues.every(c => c.ok.includes(id))) : []);
function plantMole(s, cl) {
  const C = P(s), pool = officers(s, s.player).filter(c => c.id !== C.leader && !c.dyn && !c.army && !Object.values(C.offices || {}).includes(c.id)); if (pool.length < 6) return false;
  const sus = []; while (sus.length < 6) { const c = pick(s, pool); if (!sus.includes(c.id)) sus.push(c.id); }
  s.mole = { cl, cid: pick(s, sus), sus, out: [], clues: [], since: s.turn, known: 0, test: null }; return true;
}
function endMole(s) { s.mole = null; s.flags.moleCd = s.turn + 30; }
function moleTick(s) {
  if (!P(s).alive) return; const M = s.mole;
  if (s.dvoj && (s.dvoj.to <= s.turn || !s.clans[s.dvoj.cl].alive)) s.dvoj = null;
  if (!M) { if (s.turn < 10 || (s.flags.moleCd || 0) > s.turn || !chance(s, 0.03 * evK(s))) return; const f = aliveClans(s).filter(o => o.id !== s.player && rel(s, s.player, o.id) < -10).sort((a, b) => rel(s, s.player, a.id) - rel(s, s.player, b.id)); const c = s.rival && s.clans[s.rival.id].alive && chance(s, 0.6) ? s.clans[s.rival.id] : f[0]; if (c) plantMole(s, c.id); return; }
  const m = chr(s, M.cid), T = s.clans[M.cl]; if (!m || m.cl !== s.player || m.st !== "off" || !T || !T.alive) { if (M.known) log(s, "Zprávy ze dvora přestaly unikat. Zvěd zmizel nebo ztratil pána.", "politika", [s.player]); endMole(s); return; }
  M.sus = M.sus.filter(id => { const c = chr(s, id); return c && c.st === "off" && c.cl === s.player; });
  if (M.test) { const c = chr(s, M.test); if (c) { if (M.test === M.cid) { M.proof = M.cid; s.events.push({ id: "_zvedproof", cid: c.id }); } else { if (!M.out.includes(c.id)) M.out.push(c.id); log(s, `Falešná zpráva neunikla: ${c.n} je čistý.`, "politika", [s.player]); } } M.test = null; }
  if (!M.known && s.turn - M.since >= 2) { M.known = 1; s.events.push({ id: "_zvedstopa" }); return; }
  if (M.known && chance(s, 0.4)) {
    const h = pick(s, ["zlato", "obili", "povest", "uceni"]);
    if (h === "zlato") { const g = Math.min(60, Math.round(Math.max(0, P(s).gold) * 0.05)); P(s).gold -= g; T.gold += g; if (g) log(s, `V pokladně chybí ${g} zl a zámek je neporušený.`, "politika", [s.player]); }
    if (h === "obili") { const g = Math.min(80, Math.round(P(s).grain * 0.05)); P(s).grain -= g; log(s, `Kdosi v noci otevřel sýpku, ztratilo se ${g} obilí.`, "politika", [s.player]); }
    if (h === "povest") { const o = pick(s, aliveClans(s).filter(x => x.id !== s.player && x.id !== M.cl)); if (o) { addRel(s, s.player, o.id, -5); log(s, `Tvůj důvěrný list se dostal k rodu ${o.house}. Vztah ochladl.`, "politika", [s.player, o.id]); } }
    if (h === "uceni") { P(s).res.pts = Math.max(0, P(s).res.pts - 6); T.res.pts = (T.res.pts || 0) + 6; log(s, "Zápisky učenců někdo opsal pro cizí dvůr.", "politika", [s.player]); }
  }
  if (s.turn - M.since > 30) { const g = Math.min(200, Math.round(Math.max(0, P(s).gold) * 0.15)); P(s).gold -= g; T.gold += g; m.cl = M.cl; m.loc = T.capital; m.loy = 70; log(s, `${m.n} v noci zmizel i s ${g} zl. Byl to zvěd rodu ${T.house}.`, "politika", [s.player, M.cl]); assignLords(s, s.player); endMole(s); }
}
const searchChance = s => clamp(0.5 + spyLvl(s, s.player) * 0.1 + officeVal(s, s.player, "sudi") / 350, 0.3, 0.95);
function moleSearch(s) {
  const M = s.mole; if (!M || !M.known) return "Není po čem pátrat."; if (M.actT === s.turn) return "Tento měsíc už se pátralo."; if (!pay(s, s.player, 40)) return "Výslechy stojí 40 zl."; M.actT = s.turn;
  const left = moleLeft(s), o = MOLE_SIGNS.filter(g => !M.clues.some(c => c.k === g.k)).map(g => { const v = g.f(s, chr(s, M.cid)); return { g, v, ok: M.sus.filter(id => g.f(s, chr(s, id)) === v) }; }).filter(x => left.some(id => !x.ok.includes(id)));
  if (!chance(s, searchChance(s)) || !o.length) { log(s, o.length ? "Služebnictvo mlčí, výslechy nic nepřinesly." : "Další stopy už se nenašly. Pomůže jen falešná zpráva.", "politika", [s.player]); return null; }
  const x = pick(s, o); M.clues.push({ k: x.g.k, t: x.v ? x.g.a : x.g.b, ok: x.ok }); log(s, `Nová stopa po zvědovi. ${x.v ? x.g.a : x.g.b}`, "politika", [s.player]); return null;
}
function moleTest(s, id) { const M = s.mole; if (!M || !M.known || !M.sus.includes(id)) return "Vyber podezřelého."; if (M.test) return "Jedna falešná zpráva už čeká na odpověď."; if (M.actT === s.turn) return "Tento měsíc už se pátralo."; if (!pay(s, s.player, 60)) return "Lest stojí 60 zl."; M.actT = s.turn; M.test = id; return null; }
function moleAccuse(s, id) {
  const M = s.mole, c = chr(s, id); if (!M || !M.known || !c || !M.sus.includes(id)) return "Vyber podezřelého.";
  if (id === M.cid) { s.events.push({ id: "_zveddopaden", cid: id, by: M.cl }); return null; }
  M.out.push(id); c.loy = Math.max(0, c.loy - 28); remember(s, c, P(s).leader, "krivda", -16, "křivé obvinění ze zrady"); for (const o of officers(s, s.player)) if (o.id !== id) o.loy = Math.max(0, o.loy - 3); P(s).prestige = Math.max(0, P(s).prestige - 6);
  log(s, `${c.n} byl křivě obviněn a před celým dvorem se očistil přísahou. Zvěd se směje v koutě.`, "politika", [s.player]); return null;
}
const intrigueChanceM0_ = intrigueChance;
intrigueChance = function (s, from, to, k, agent) { const v = intrigueChanceM0_(s, from, to, k, agent); return isPlayer(s, from) ? clamp(v + (s.dvoj && s.dvoj.cl === to ? 0.2 : 0) - (s.mole && s.mole.cl === to ? 0.12 : 0), 0.03, 0.92) : v; };
