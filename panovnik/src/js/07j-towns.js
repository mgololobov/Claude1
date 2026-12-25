// Další stavby, specializace měst, obchodní smlouvy a kupecké karavany.
const isTown = p => !!(p.city || p.b.mesto);
Object.assign(BUILD, {
  predmesti: { n: "Rozšíření hranic města", cost: 340, time: 6, max: 99, need: isTown, d: "strop obchodu +10, obyvatelé +1500 a prostor pro dalších 3000; lze opakovat bez omezení" },
  trznice: { n: "Tržnice a kupecký dům", cost: 260, time: 5, max: 3, need: isTown, d: "strop obchodu +8, výnos obchodních cest v kraji +10 %" },
  pivovar: { n: "Právovárečný pivovar", cost: 200, time: 4, max: 2, need: isTown, d: "+5 zl měsíčně a trochu spokojenější lid" },
  mlyny: { n: "Vodní mlýny", cost: 170, time: 4, max: 3, d: "strop zemědělství +6, sklizeň +5 %" },
  kostel: { n: "Farní kostely", cost: 150, time: 4, max: 3, d: "spokojenost lidu +3" },
  spital: { n: "Špitál a lázně", cost: 220, time: 5, max: 2, d: "spokojenost +2, víc obyvatel se do kraje vejde, mor kratší" },
  zbrojnice: { n: "Zbrojnice a cvičiště", cost: 260, time: 5, max: 3, d: "posádka může být o 600 mužů větší, +2 zbroje měsíčně" },
  veze: { n: "Strážní věže", cost: 160, time: 3, max: 3, d: "výrazně brzdí lapky, hradby +30" },
});
const bl = (p, b) => (p.b && p.b[b]) || 0;

// ---------- specializace měst ----------
const nearRes = (s, p, r) => p.res.includes(r) || p.nb.some(n => s.provs[n].res.includes(r) && s.provs[n].owner === p.owner);
const SPECS = {
  sukno: { n: "Soukenictví", good: "sukno", art: "trh", d: "výnos kraje +7 % za stupeň", ok: () => true },
  zbrane: { n: "Zbrojířství", good: "zbraně", art: "dul", d: "+3 zbroje a +3 zl měsíčně za stupeň", ok: (s, p) => nearRes(s, p, "zelezo"), req: "železo v kraji nebo ve tvém sousedním kraji" },
  pivo: { n: "Sladovnictví a pivo", good: "pivo", art: "hudba", d: "+5 zl měsíčně a spokojenost +2 za stupeň", ok: (s, p) => p.agri >= 35, req: "zemědělství aspoň 35" },
  sklo: { n: "Sklářství", good: "sklo", art: "les", d: "+8 zl měsíčně za stupeň", ok: (s, p) => p.ter === "l" || p.ter === "h" || p.ter === "k", req: "lesnatý nebo hornatý kraj" },
  sul: { n: "Solný sklad", good: "sůl", art: "lod", d: "+9 zl měsíčně za stupeň", ok: (s, p) => nearRes(s, p, "sul") || p.ter === "p", req: "sůl v okolí nebo mořské pobřeží" },
  mince: { n: "Mincování", good: "stříbro", art: "dul", d: "doly v kraji vynášejí o 15 % víc za stupeň", ok: (s, p) => p.res.includes("stribro") && bl(p, "dul") > 0, req: "stříbrný důl v kraji" },
  trhy: { n: "Výroční trhy", good: null, art: "obchod", d: "výnos obchodních cest v kraji +25 % za stupeň, strop obchodu +5 za stupeň", ok: (s, p) => provRoutes(p).length > 0, req: "obchodní cesta" },
  skoly: { n: "Učené město", good: "knihy", art: "uceni", d: "+0,8 bodu učenosti měsíčně za stupeň", ok: (s, p) => bl(p, "klaster") > 0, req: "klášter" },
};
const SPEC_AT = [0, 36, 96]; // po kolika měsících roste věhlas
const specLv = p => (!p.spec ? 0 : 1 + SPEC_AT.filter((m, i) => i && (p.specM || 0) >= m).length);
const hasSpec = (p, k) => (p.spec === k ? specLv(p) : 0);
function specKinds(s, cid) { return new Set(clanProvs(s, cid).filter(p => p.spec && !p.occ).map(p => p.spec)); }
const netMult = (s, cid) => 1 + Math.min(0.24, Math.max(0, specKinds(s, cid).size - 1) * 0.04);
const specCost = p => (p.spec ? 500 : 200);
function canSpec(s, cid, p, k) {
  const X = SPECS[k]; if (!X || !p || p.owner !== cid) return "Vyber vlastní město."; if (!isTown(p)) return "Nejdřív lokuj město."; if (p.spec === k) return "Už se tomu věnuje."; if (p.occ || p.siege) return "O kraj se válčí.";
  if (!X.ok(s, p)) return "Podmínka: " + X.req + "."; if ((p.specCd || 0) > s.turn) return `Změna možná za ${p.specCd - s.turn} měs.`; return s.clans[cid].gold < specCost(p) ? "Málo zlata." : null;
}
function setSpec(s, cid, pid, k) {
  const p = s.provs[pid], e = canSpec(s, cid, p, k); if (e) return e; s.clans[cid].gold -= specCost(p); p.spec = k; p.specM = 0; p.specCd = s.turn + 36;
  log(s, `${p.n}: město se zaměřilo na ${SPECS[k].n.toLowerCase()}.`, "obchod", [cid]); return null;
}
// příspěvky do hospodářství kraje
const townGoldMult = (s, p) => 1 + hasSpec(p, "sukno") * 0.07;
function townGoldFlat(s, p) { return (bl(p, "pivovar") * 5 + hasSpec(p, "zbrane") * 3 + hasSpec(p, "pivo") * 5 + hasSpec(p, "sklo") * 8 + hasSpec(p, "sul") * 9) * netMult(s, p.owner) * bandMult(p); }
const townRouteMult = (s, p) => (1 + bl(p, "trznice") * 0.1 + hasSpec(p, "trhy") * 0.25) * netMult(s, p.owner);
const townComCap = p => bl(p, "predmesti") * 10 + bl(p, "trznice") * 8 + hasSpec(p, "trhy") * 5;
const townLoy = p => bl(p, "kostel") * 3 + bl(p, "spital") * 2 + bl(p, "pivovar") + hasSpec(p, "pivo") * 2;

// stavba přímo z okna Města, bez vazala
function buildDirect(s, cid, pid, b) {
  const p = s.provs[pid]; if (!p || !BUILD[b]) return "Není."; if (p.occ || p.siege) return "O kraj se válčí."; const e = canBuild(s, cid, p, b); if (e) return e;
  const g = buildCost(s, cid, b, p); s.clans[cid].gold -= g; p.build = { b, left: BUILD[b].time + 1, total: BUILD[b].time + 1 }; log(s, `Zahájena stavba v kraji ${p.n}: ${BUILD[b].n} za ${g} zl.`, "stavby", [cid]); return null;
}

// ---------- obchodní smlouvy ----------
const treatyMax = s => 2 + (hasTechSafe(s, s.player, "smenka") ? 1 : 0) + (clanProvs(s, s.player).some(p => hasSpec(p, "trhy") >= 2) ? 1 : 0);
function treatyGold(s, o) {
  const a = sum(clanProvs(s, s.player).filter(p => !p.occ).map(p => p.com)), b = sum(clanProvs(s, o).filter(p => !p.occ).map(p => p.com));
  const goods = [...specKinds(s, s.player)].filter(k => SPECS[k].good && !specKinds(s, o).has(k)).length;
  return r1(Math.sqrt(a * b) * 0.03 * (1 + goods * 0.15));
}
function canTreaty(s, o) {
  const C = P(s), T = s.clans[o]; if (!T || !T.alive || o === s.player) return "Vyber cizí rod."; if ((C.treaties || []).includes(o)) return "Smlouva už platí."; if (atWar(s, s.player, o)) return "Jste ve válce.";
  if (rel(s, s.player, o) < 10) return "Vztah musí být aspoň 10."; if ((C.treaties || []).length >= treatyMax(s)) return `Víc než ${treatyMax(s)} smlouvy neudržíš.`; return C.gold < 80 ? "Poselstvo stojí 80 zl." : null;
}
function signTreaty(s, o) { const e = canTreaty(s, o); if (e) return e; const C = P(s); C.gold -= 80; C.treaties = (C.treaties || []).concat(o); addRel(s, s.player, o, 4); log(s, `Obchodní smlouva s rodem ${s.clans[o].house}.`, "obchod", [s.player, o]); return null; }
function endTreaty(s, o) { const C = P(s); if (!(C.treaties || []).includes(o)) return "Smlouva neplatí."; C.treaties = C.treaties.filter(x => x !== o); addRel(s, s.player, o, -8); return null; }
const treatyIncome = s => sum((P(s).treaties || []).map(o => (s.clans[o] && s.clans[o].alive ? treatyGold(s, o) : 0)));

// ---------- kupecké karavany ----------
const CARAVANS = {
  lubek: { n: "Lübeck", m: 4, risk: 0.12, gain: 1.3, want: ["pivo", "sukno", "sul"] }, benatky: { n: "Benátky", m: 5, risk: 0.16, gain: 1.38, want: ["mince", "sklo", "zbrane"] },
  flandry: { n: "Flandry", m: 6, risk: 0.18, gain: 1.45, want: ["mince", "sklo", "skoly"] }, novgorod: { n: "Novgorod", m: 7, risk: 0.24, gain: 1.6, want: ["sukno", "sul", "pivo"] }, carihrad: { n: "Cařihrad", m: 9, risk: 0.3, gain: 1.85, want: ["zbrane", "sukno", "mince"] },
};
const caravanMatch = (s, k) => CARAVANS[k].want.filter(w => specKinds(s, s.player).has(w)).length;
const caravanRisk = (s, k, guard) => { const ps = clanProvs(s, s.player), bd = ps.filter(p => p.band > 30).length / Math.max(1, ps.length); return clamp((CARAVANS[k].risk + bd * 0.4 + (enemiesOf(s, s.player).length ? 0.06 : 0)) * (guard ? 0.45 : 1), 0.03, 0.7); };
const caravanGain = (s, k) => CARAVANS[k].gain + caravanMatch(s, k) * 0.12;
function sendCaravan(s, k, amt, guard) {
  const C = P(s); amt = Math.floor(+amt); C.karav = C.karav || []; if (!CARAVANS[k]) return "Vyber cíl."; if (!(amt >= 100 && amt <= 1500)) return "Do karavany lze vložit 100 až 1500 zl."; if (C.karav.length >= 2) return "Na cestě už jsou dvě karavany.";
  const c = amt + (guard ? Math.round(amt * 0.12) : 0); if (!pay(s, s.player, c)) return `Karavana stojí ${c} zl.`;
  C.karav.push({ k, amt, guard: !!guard, risk: caravanRisk(s, k, guard), gain: caravanGain(s, k), left: CARAVANS[k].m }); log(s, `Do města ${CARAVANS[k].n} vyrazila karavana za ${amt} zl.`, "obchod", [s.player]); return null;
}

function townTick(s) {
  for (const p of Object.values(s.provs)) {
    if (p.spec) { p.specM = (p.specM || 0) + (p.occ || p.siege ? 0 : 1); const lv = specLv(p); if (SPEC_AT.includes(p.specM) && lv > 1 && isPlayer(s, p.owner)) { P(s).prestige += 5; log(s, `${p.n} proslulo: ${SPECS[p.spec].n.toLowerCase()} je na ${lv}. stupni.`, "obchod", [p.owner]); } }
    const C = s.clans[p.owner]; if (!C) continue; C.zbroj = (C.zbroj || 0) + bl(p, "zbrojnice") * 2 + hasSpec(p, "zbrane") * 3; if (C.res) C.res.pts += hasSpec(p, "skoly") * 0.8;
    if (p.plague > 1 && bl(p, "spital") && chance(s, 0.2 * bl(p, "spital"))) p.plague--;
  }
  for (const C of aliveClans(s)) if (!isPlayer(s, C.id)) aiTowns(s, C.id);
  const C = P(s); if (!C.alive) return;
  C.treaties = (C.treaties || []).filter(o => { const ok = s.clans[o] && s.clans[o].alive && !atWar(s, s.player, o) && rel(s, s.player, o) > -10; if (!ok) log(s, `Obchodní smlouva s rodem ${s.clans[o] ? s.clans[o].house : ""} zanikla.`, "obchod", [s.player]); return ok; });
  for (const o of C.treaties) s.clans[o].gold += treatyGold(s, o) * 0.6;
  for (const k of (C.karav || []).slice()) if (--k.left <= 0) {
    C.karav = C.karav.filter(x => x !== k); const bad = chance(s, k.risk), half = bad && chance(s, 0.5), g = bad ? (half ? Math.round(k.amt * 0.5) : 0) : Math.round(k.amt * (k.gain + (rnd(s) - 0.5) * 0.3)); C.gold += g;
    s.events.push({ id: "_karavana", k: k.k, amt: k.amt, g, bad });
  }
}
function aiTowns(s, cid) {
  const C = s.clans[cid]; if (C.gold < 900 || enemiesOf(s, cid).length || !chance(s, 0.25)) return; const ps = clanProvs(s, cid).filter(p => !p.occ && !p.siege); if (!ps.length) return; const p = pick(s, ps);
  if (isTown(p) && !p.spec) { const k = Object.keys(SPECS).filter(x => !canSpec(s, cid, p, x)); if (k.length) { setSpec(s, cid, p.id, pick(s, k)); return; } }
  if (C.gold < 1800 || p.build) return; const b = Object.keys(BUILD).filter(x => !canBuild(s, cid, p, x) && buildCost(s, cid, x, p) < C.gold * 0.35); if (b.length) buildDirect(s, cid, p.id, pick(s, b));
}
