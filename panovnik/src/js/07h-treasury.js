// Na co s penězi: nákladnost dvora, zvelebování krajů, koupě země a ztráty z přeplněné komory.

// ---------- ztráty z pokladu ----------
// Komora unese zásobu asi za čtyři měsíce příjmů. Co je navíc, rozkrádají úředníci a rozpouštějí dvořané.
const hoardLimit = (s, cid, inc) => Math.max(3000, Math.round(inc * 4));
function hoardLoss(s, cid, inc) {
  const C = s.clans[cid], over = C.gold - hoardLimit(s, cid, inc); if (over <= 0) return 0;
  return over * 0.03 * (1 - officeVal(s, cid, "komori") / 250) * (hasTechSafe(s, cid, "dvojite_ucetnictvi") ? 0.7 : 1);
}

// ---------- nákladnost dvora (jen hráč) ----------
const COURTLV = [
  { n: "Skromný", pct: 0, k: 0.5, pr: -0.4, loy: -0.15, d: "Poloviční náklady dvora, ale prestiž −0,4 a věrnost vazalů −0,15 měsíčně." },
  { n: "Slušný", pct: 0, k: 1, pr: 0, loy: 0, d: "Běžný panovnický dvůr." },
  { n: "Okázalý", pct: 0.08, k: 1, pr: 0.6, loy: 0.15, d: "Osm procent příjmů. Prestiž +0,6 a věrnost vazalů +0,15 měsíčně." },
  { n: "Skvělý", pct: 0.18, k: 1, pr: 1.3, loy: 0.3, rel: 0.15, d: "Osmnáct procent příjmů. Prestiž +1,3, věrnost vazalů +0,3 a vztahy se všemi rody +0,15 měsíčně." },
];
const courtLv = (s, cid) => (s.clans[cid].courtLv == null ? 1 : s.clans[cid].courtLv);
const courtCost = (s, cid, base, inc) => base * COURTLV[courtLv(s, cid)].k + Math.max(0, inc) * COURTLV[courtLv(s, cid)].pct;
function setCourt(s, v) {
  const C = P(s), o = courtLv(s, s.player); v = clamp(+v || 0, 0, 3); if (v === o) return null;
  if ((C.courtCd || 0) > s.turn) return `Dvůr lze znovu změnit za ${C.courtCd - s.turn} měs.`;
  if (v < o) C.prestige = Math.max(0, C.prestige - 15 * (o - v));
  C.courtLv = v; C.courtCd = s.turn + 12; log(s, `Panovnický dvůr je nyní ${COURTLV[v].n.toLowerCase()}.${v < o ? " Úspory stály prestiž." : ""}`, "politika", [s.player]); return null;
}

// ---------- zvelebení krajů ----------
const IMPROVE = {
  cesty: { n: "Dlážděné cesty", art: "karavana", d: "strop obchodu +12 a obchod hned +4", e: p => { p.comMax += 12; p.com += 4; } },
  rybniky: { n: "Rybníky a meliorace", art: "uroda", d: "strop zemědělství +12 a zemědělství hned +4", e: p => { p.agriMax += 12; p.agri += 4; } },
  soud: { n: "Radnice a krajský soud", art: "mesto", d: "spokojenost lidu +0,4 měsíčně (nejvýš do 85)", e: () => {} },
};
const IMP_MAX = 3, impSum = p => sum(Object.values(p.imp || {}));
function improveCost(s, cid, pid) {
  const all = sum(clanProvs(s, cid).map(impSum));
  return Math.round(450 * (1 + 0.5 * impSum(s.provs[pid])) * (1 + 0.05 * all) / 10) * 10;
}
function canImprove(s, cid, pid, k) {
  const p = s.provs[pid]; if (!IMPROVE[k] || !p || p.owner !== cid) return "Vyber vlastní kraj."; if (p.occ || p.siege) return "V kraji se válčí.";
  if (p.impB) return `Už se tu pracuje (${IMPROVE[p.impB.k].n}, ještě ${p.impB.left} měs.).`; if (((p.imp || {})[k] || 0) >= IMP_MAX) return "Víc už zvelebit nejde.";
  return s.clans[cid].gold < improveCost(s, cid, pid) ? "Málo zlata." : null;
}
function improve(s, cid, pid, k) {
  const e = canImprove(s, cid, pid, k); if (e) return e; const p = s.provs[pid], c = improveCost(s, cid, pid);
  s.clans[cid].gold -= c; p.impB = { k, left: 8 }; log(s, `Zvelebení kraje ${p.n}: ${IMPROVE[k].n} za ${c} zl (8 měsíců).`, "stavby", [cid]); return null;
}

// ---------- koupě země ----------
// Zadlužení páni prodávali a zastavovali celé kraje; Karel IV. tak roku 1373 získal Braniborsko.
function landPrice(s, pid) {
  const p = s.provs[pid], n = (s.flags.bought || 0);
  return Math.round((dev(p) * 28 + p.castle * 350 + p.pop * 20) * (1 + 0.35 * n) * clamp(1.5 - rel(s, s.player, p.owner) / 100, 0.6, 1.5) / 50) * 50;
}
function canBuyLand(s, pid) {
  const p = s.provs[pid], me_ = s.player; if (!p || p.owner === me_) return "Vyber cizí kraj."; const o = p.owner, C = s.clans[o];
  if (!p.nb.some(n => s.provs[n].owner === me_)) return "Kraj s tvou zemí nesousedí."; if (p.id === C.capital) return "Sídlo rodu není na prodej.";
  if (clanProvs(s, o).length < 3) return "Mají příliš málo krajů."; if (p.occ || p.siege) return "O kraj se válčí."; if (atWar(s, me_, o)) return "Jste ve válce.";
  if (rel(s, me_, o) < 15) return "Prodají jen pánovi, se kterým vycházejí (vztah aspoň 15).";
  if (C.gold > 6000) return "Zlata mají dost, prodávat nemusí.";
  if ((s.flags.landCd || 0) > s.turn) return `O další koupi lze jednat za ${s.flags.landCd - s.turn} měs.`; return null;
}
function landOffers(s) { return Object.values(s.provs).filter(p => p.owner !== s.player && p.nb.some(n => s.provs[n].owner === s.player)); }
function buyLand(s, pid) {
  const e = canBuyLand(s, pid); if (e) return e; const p = s.provs[pid], o = p.owner, c = landPrice(s, pid); if (!pay(s, s.player, c)) return `Kraj stojí ${c} zl.`;
  s.clans[o].gold += c; transferProv(s, pid, s.player, "koupě"); p.loy = Math.max(p.loy, 45); assignLords(s, s.player); assignLords(s, o);
  s.flags.bought = (s.flags.bought || 0) + 1; s.flags.landCd = s.turn + 24;
  for (const x of aliveClans(s)) if (x.id !== s.player && x.id !== o && rel(s, s.player, x.id) < 40) addRel(s, s.player, x.id, -4);
  news(s, `${P(s).house} koupili od rodu ${s.clans[o].house} kraj ${p.n} za ${c} zl.`, "politika", [s.player, o]); return null;
}

// ---------- umělá inteligence a měsíční tah ----------
function aiTreasury(s, cid) {
  const C = s.clans[cid], ps = clanProvs(s, cid); if (!ps.length || enemiesOf(s, cid).length && C.gold < 5000) return;
  for (let i = 0; i < 2 && C.gold > 2500; i++) {
    const p = pick(s, ps), k = p.loy < 55 ? "soud" : p.ter === "h" || p.city ? "cesty" : pick(s, ["cesty", "rybniky"]);
    if (improveCost(s, cid, p.id) < C.gold * 0.5) improve(s, cid, p.id, k);
  }
}
function treasuryTick(s) {
  for (const p of Object.values(s.provs)) {
    if (p.impB && !p.occ && !p.siege && --p.impB.left <= 0) { const k = p.impB.k; p.impB = null; p.imp = p.imp || {}; p.imp[k] = (p.imp[k] || 0) + 1; IMPROVE[k].e(p); if (isPlayer(s, p.owner)) log(s, `${IMPROVE[k].n} v kraji ${p.n}: hotovo.`, "stavby", [p.owner]); }
    const j = (p.imp || {}).soud; if (j && p.loy < 85) p.loy = Math.min(85, p.loy + 0.4 * j);
  }
  for (const C of aliveClans(s)) if (!isPlayer(s, C.id)) aiTreasury(s, C.id);
  const C = P(s); if (!C.alive) return; const L = COURTLV[courtLv(s, s.player)];
  C.prestige = Math.max(0, C.prestige + L.pr);
  if (L.loy) for (const c of officers(s, s.player)) if (c.id !== C.leader && (L.loy < 0 || c.loy < 90)) c.loy = clamp(c.loy + L.loy, 0, 100);
  if (L.rel) for (const x of aliveClans(s)) if (x.id !== s.player && rel(s, s.player, x.id) < 40 && !atWar(s, s.player, x.id)) addRel(s, s.player, x.id, L.rel);
}

// ---------- nákladná velká díla ----------
Object.assign(WORKS, {
  hrad: { n: "Korunní hrad", cost: 9000, months: 48, art: "poklad", d: "+1,5 prestiže měsíčně a stabilita +1 při dokončení, hradby kraje +300", ok: (s, cid, p) => p.id !== s.clans[cid].capital && p.castle >= 3 && clanProvs(s, cid).length >= 8, req: "mimo sídlo, v kraji s hradem 3. úrovně, říše aspoň 8 krajů" },
  nove_mesto: { n: "Nové Město", cost: 8000, months: 48, art: "mesto", d: "v sídle strop obchodu +40, obchod +15 a obyvatelé +10 000", ok: (s, cid, p) => p.id === s.clans[cid].capital && (p.b.mesto || 0) >= 2, req: "v sídle s lokací města 2. úrovně" },
  silnice: { n: "Zemské stezky", cost: 6500, months: 36, art: "karavana", d: "strop obchodu +8 a obchod +3 ve všech tvých krajích", ok: (s, cid) => clanProvs(s, cid).length >= 6, req: "říše aspoň 6 krajů" },
});
function workDone(s, cid, wid, p) {
  if (wid === "hrad") { changeStab(s, cid, 1, "korunní hrad"); p.dur += 300; }
  if (wid === "nove_mesto") { p.comMax += 40; p.com += 15; p.pop += 10; }
  if (wid === "silnice") for (const q of clanProvs(s, cid)) { q.comMax += 8; q.com += 3; }
}
