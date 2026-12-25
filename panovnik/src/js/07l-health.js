// Nemoci postav a epidemie v krajích (mor řeší 07d-fun.js).

// ---------- nemoci postav ----------
// hp = měsíční úbytek zdraví, rec = měsíční šance na uzdravení, pd = násobek rizika smrti
const ILL = {
  horecka: { n: "Horečka", hp: 5, rec: 0.35, pd: 2, w: 5 }, uplavice: { n: "Úplavice", hp: 8, rec: 0.35, pd: 3, w: 2 },
  nestovice: { n: "Neštovice", hp: 9, rec: 0.3, pd: 4, w: 1 }, souchotiny: { n: "Souchotiny", hp: 3, rec: 0.05, pd: 2.5, w: 1 },
  dna: { n: "Dna", hp: 2, rec: 0.08, pd: 1.3, w: 2, min: 42 }, rana: { n: "Zanícená rána", hp: 8, rec: 0.3, pd: 3, w: 0 },
};
const CURES = {
  lekar: { n: "Lékař", cost: 60, add: 0.3, hp: 6, d: "pouští žilou, míchá dryáky, většinou pomůže" }, bylinky: { n: "Bylinkářka", cost: 15, add: 0.15, hp: 3, d: "levné odvary z bylin" },
  lazne: { n: "Lázně", cost: 35, add: 0.08, hp: 8, d: "posílí tělo, na nákazu nestačí" }, modlitby: { n: "Modlitby", cost: 0, add: 0.06, hp: 0, d: "nic nestojí a duchovenstvo je rádo" },
};
const sickPool = (s, cid) => Object.values(s.chars).filter(c => c.cl === cid && ["off", "fam", "kid"].includes(c.st));
function fallIll(s, c, k) {
  if (!c || c.ill) return; c.ill = { k }; if (c.cl !== s.player) return;
  log(s, `${c.n}: ${ILL[k].n.toLowerCase()}.`, "rod", [s.player]); const h = heirsOf(s, s.player)[0];
  if ((c.id === P(s).leader || h && h.id === c.id || c.dyn) && !s.events.some(e => e.id === "_onemocnel")) s.events.push({ id: "_onemocnel", cid: c.id });
}
const cureCost = (s, k) => CURES[k].cost;
function cureChance(s, c, k) { return clamp(ILL[c.ill.k].rec + CURES[k].add + (k === "lekar" && hasCourt(s, c.cl, "lekar") ? 0.15 : 0) + 0.2 * retQ(s, "lekar") + (hasTechSafe(s, c.cl, "medicina") ? 0.08 : 0) - (c.ill.k === "souchotiny" || c.ill.k === "dna" ? 0.15 : 0), 0.05, 0.95); }
function cure(s, cid, k) {
  const c = chr(s, cid), X = CURES[k]; if (!c || !c.ill || c.cl !== s.player) return "Není nemocen."; if (!X) return "Neznámá léčba."; if (c.ill.t === s.turn) return "Tento měsíc už se léčí."; if (!pay(s, s.player, X.cost)) return "Málo zlata.";
  const n = ILL[c.ill.k].n.toLowerCase(), ok = chance(s, cureChance(s, c, k)); c.hp = Math.min(100, c.hp + X.hp); if (k === "modlitby") mod(s, "duchovni", 1, 6, "Modlitby za nemocné");
  if (ok) { c.ill = null; log(s, `${c.n} se uzdravuje (${n}).`, "rod", [s.player]); } else { c.ill.t = s.turn; log(s, `${X.n}: ${c.n} se zatím neuzdravuje (${n}).`, "rod", [s.player]); } return null;
}
function illnessTick(s) {
  for (const c of Object.values(s.chars)) {
    if (!c.cl || !["off", "fam", "kid"].includes(c.st)) { if (c.ill && c.st === "dead") c.ill = null; continue; }
    const p = s.provs[c.loc], a = age(s, c);
    if (c.ill) { const I = ILL[c.ill.k]; c.hp = Math.max(6, c.hp - I.hp); if (chance(s, I.rec * (c.cl === s.player ? 0.8 : 1.3))) { if (c.cl === s.player) log(s, `${c.n} se uzdravuje (${I.n.toLowerCase()}).`, "rod", [s.player]); c.ill = null; } continue; }
    let r = 0.0025 + (a > 50 ? 0.003 : 0) + ((c.traits || []).includes("nemocny") ? 0.006 : 0); if (p && p.epi && p.epi.k !== "dobytek") r += 0.05; if (c.army && s.month >= 5 && s.month <= 8) r += 0.004;
    if (!chance(s, r)) continue;
    if (p && p.epi && ILL[p.epi.k]) { fallIll(s, c, p.epi.k); continue; }
    const ks = Object.keys(ILL).filter(k => ILL[k].w && a >= (ILL[k].min || 0)); let x = rnd(s) * sum(ks.map(k => ILL[k].w)); for (const k of ks) { x -= ILL[k].w; if (x <= 0) { fallIll(s, c, k); break; } }
  }
}

// ---------- epidemie ----------
const EPI = {
  nestovice: { n: "Neštovice", pop: 0.008, loy: 1, spread: 0.05, m: [4, 7], d: "umírají hlavně děti" }, uplavice: { n: "Úplavice", pop: 0.006, loy: 1, spread: 0.04, m: [3, 5], men: 0.02, d: "řádí i mezi posádkou" },
  zimnice: { n: "Bažinná zimnice", pop: 0.004, loy: 0.5, spread: 0.02, m: [3, 6], men: 0.01, d: "přichází s létem z mokřin" }, dobytek: { n: "Dobytčí mor", pop: 0, loy: 1.2, spread: 0.06, m: [3, 6], agri: 1.5, d: "hynou krávy a voli, pole leží ladem" },
};
function startEpi(s, p, k) { if (p.epi || p.plague || (p.epiFree || 0) > s.turn) return false; p.epi = { k, left: rint(s, ...EPI[k].m) }; return true; }
function epidemicTick(s) {
  const wet = (s.weather || {}).t === "desty", summer = s.month >= 5 && s.month <= 8;
  for (const p of Object.values(s.provs)) {
    if (!p.epi) {
      const r = 0.0004 + (wet ? 0.0004 : 0) + (p.siege ? 0.012 : 0); let k = null;
      if (chance(s, r)) k = p.siege || wet ? "uplavice" : "nestovice"; else if (chance(s, 0.0004)) k = "dobytek"; else if (summer && p.ter === "b" && chance(s, 0.006)) k = "zimnice";
      if (k && startEpi(s, p, k) && p.owner === s.player) { log(s, `${EPI[k].n} v kraji ${p.n}!`, "svet", [s.player]); if (!s.events.some(e => e.id === "_epidemie")) s.events.push({ id: "_epidemie", pid: p.id, k }); } continue;
    }
    const E = EPI[p.epi.k], sp = bl(p, "spital"); p.pop = r1(Math.max(2, p.pop * (1 - E.pop * (1 - 0.25 * sp)))); p.loy = Math.max(5, p.loy - E.loy); if (E.men) loseMen(p.troops, Math.round(men(p.troops) * E.men)); if (E.agri) p.agri = Math.max(5, r1(p.agri - E.agri));
    if (!((p.quar || 0) > s.turn)) for (const n of p.nb) { const q = s.provs[n]; if (!((q.quar || 0) > s.turn) && chance(s, E.spread * (bl(q, "spital") ? 0.6 : 1)) && startEpi(s, q, p.epi.k) && q.owner === s.player) log(s, `${E.n} se rozšířila z kraje ${p.n} do kraje ${q.n}.`.replace("Dobytčí mor se rozšířila", "Dobytčí mor se rozšířil").replace("Neštovice se rozšířila", "Neštovice se rozšířily"), "svet", [s.player]); }
    p.epi.left -= 1 + (sp && chance(s, 0.25 * sp) ? 1 : 0); if (p.epi.left <= 0) { if (p.owner === s.player) log(s, `Nákaza v kraji ${p.n} pominula (${E.n.toLowerCase()}).`, "svet", [s.player]); p.epi = null; p.epiFree = s.turn + 24; }
  }
}
function healEpi(s, pid) { const p = s.provs[pid]; if (!p || p.owner !== s.player || !p.epi) return "V kraji není nákaza."; if (p.epiT === s.turn) return "Lékaři už tam tento měsíc jsou."; if (!pay(s, s.player, 80)) return "Lékaři stojí 80 zl."; p.epiT = s.turn; p.epi.left -= 2; p.loy = Math.min(100, p.loy + 3); if (p.epi.left <= 0) { p.epi = null; p.epiFree = s.turn + 24; } log(s, `Do kraje ${p.n} odjeli lékaři a bylinkáři.`, "svet", [s.player]); return null; }
function healthTick(s) { illnessTick(s); epidemicTick(s); }
