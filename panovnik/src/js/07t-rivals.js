// Povahy cizích panovníků, jejich paměť na tvé činy a dopisy.

// war = chuť do válek, dip = ochota jednat s hráčem podle druhu poselstva
const PERS = {
  dobyvatel: { n: "Dobyvatel", war: 1.35, d: "Hledá záminky k válce a váží si jen síly.", dip: { spojenectvi: -4, vazalstvi: -10, mir: -6 }, hi: "Píšu krátce, meč mi leží líp v ruce než brk.", bye: "Rozmysli si to, dokud máš čas." },
  kupec: { n: "Kupec na trůně", war: 0.8, d: "Počítá zisk a ztrátu. Dá se s ním dohodnout, když se to vyplatí.", dip: { spojenectvi: 2, snatek_veno: 6, mir_zlato: 12, pomoc: -6 }, hi: "Dovol, abych ti předložil účet i nabídku.", bye: "Dobrá smlouva živí obě strany." },
  lstivec: { n: "Pletichář", war: 0.95, d: "Usmívá se a plete sítě. Jeho sliby mívají druhé dno.", dip: { spojenectvi: 4, pomoc: -10 }, hi: "Věřím, že tento list čteš o samotě.", bye: "List prosím spal." },
  zboznik: { n: "Zbožný panovník", war: 0.75, d: "Ctí přísahy a církev. Zradu a násilí na duchovních neodpouští.", dip: { mir: 6, snatek: 4 }, hi: "Pokoj tobě i tvému domu.", bye: "Modlím se za tebe." },
  rytir: { n: "Rytíř", war: 1.05, d: "Drží slovo, ctí odvahu a pomáhá přátelům. Lest pokládá za hanbu.", dip: { pomoc: 10, spojenectvi: 4, vazalstvi: -6 }, hi: "Zdravím tě jako rytíř rytíře.", bye: "Na mé slovo je spoleh." },
  opatrnik: { n: "Opatrník", war: 0.65, d: "Nejraději by měl klid. Bojí se silných sousedů a hledá ochranu.", dip: { spojenectvi: 8, mir: 8, poddat: 8, pomoc: -4 }, hi: "Dlouho jsem váhal, zda ti psát.", bye: "Prosím, ať to zůstane mezi námi." },
};
const PERS_TR = { ctizadostivy: ["dobyvatel", 3], vojevudce: ["dobyvatel", 3], prchlivy: ["dobyvatel", 2], kruty: ["dobyvatel", 2], hospodar: ["kupec", 3], lakomy: ["kupec", 3], lstivy: ["lstivec", 4], zbozny: ["zboznik", 4], skromny: ["zboznik", 1], laskavy: ["zboznik", 1], stateny: ["rytir", 3], verny: ["rytir", 2], stedry: ["rytir", 2], moudry: ["opatrnik", 2], diplomat: ["opatrnik", 2] };
// Povaha plyne z vlastností a schopností hlavy rodu; novým vládcem se mění.
function persOf(s, cid) {
  const C = s.clans[cid], L = C && leaderOf(s, cid); if (!L) return "opatrnik"; const sc = { dobyvatel: 0, kupec: 0, lstivec: 0, zboznik: C.type === "dyn" ? 0 : 3, rytir: 0, opatrnik: 0.5 };
  for (const t of L.traits || []) if (PERS_TR[t]) sc[PERS_TR[t][0]] += PERS_TR[t][1];
  sc.dobyvatel += (st(L, "ved") - 60) / 20; sc.rytir += (st(L, "uda") - 60) / 18; sc.kupec += (st(L, "spr") - 60) / 18; sc.lstivec += (st(L, "roz") - 65) / 20; if (st(L, "ved") < 45) sc.opatrnik += 1.5;
  return Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0];
}

// ---------- paměť rodů na hráče ----------
// C.pam = [{ k, v, y, t }], v se znaménkem; postupně bledne a s novým vládcem slábne.
function deed(s, cid, k, v, t) {
  const C = s.clans[cid]; if (!C || !C.alive || cid === s.player) return; C.pam = C.pam || []; if (persOf(s, cid) === "zboznik" && k === "zrada") v = Math.round(v * 1.4); if (persOf(s, cid) === "rytir" && k === "cest") v = Math.round(v * 1.4);
  const o = C.pam.find(m => m.k === k && m.t === t); if (o) { o.v = clamp(o.v + v / 2, -60, 40); o.y = s.year; } else C.pam.push({ k, v, y: s.year, t }); if (C.pam.length > 8) C.pam = C.pam.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 8);
}
const pamSum = (s, cid) => clamp(Math.round(sum(((s.clans[cid] || {}).pam || []).map(m => m.v))), -60, 40);
function pamTick(s) {
  for (const C of aliveClans(s)) {
    if (C.id === s.player || !C.pam || !C.pam.length) continue;
    if (C.pamL && C.pamL !== C.leader) for (const m of C.pam) m.v = r1(m.v * 0.6); C.pamL = C.leader;
    if (s.month === 0) { for (const m of C.pam) m.v = r1(m.v * (m.v < 0 ? 0.88 : 0.85)); C.pam = C.pam.filter(m => Math.abs(m.v) >= 2); }
    const v = pamSum(s, C.id), r = rel(s, C.id, s.player); if (v < -8 && r > v) addRel(s, C.id, s.player, v / 100); else if (v > 8 && r < v * 1.5) addRel(s, C.id, s.player, v / 60);
  }
}
const declareWarR0_ = declareWar;
declareWar = function (s, a, b, why) {
  const me_ = isPlayer(s, a), al = me_ && allied(s, a, b), tr = me_ && truceUntil(s, a, b) > s.turn && !((s.clans[b].ban || 0) > s.turn), foes = me_ ? enemiesOf(s, b).slice() : [], cb = me_ && !why ? cbAgainst(s, a, b) : "x";
  const e = declareWarR0_(s, a, b, why); if (e || !me_) return e;
  deed(s, b, "valka", -7, "vyhlásil jsi jim válku"); if (cb === "zadna") deed(s, b, "zrada", -12, "napadl jsi je bez záminky");
  for (const f of foes) deed(s, f, "cest", 8, "postavil ses jejich nepříteli");
  if (al || tr) { deed(s, b, "zrada", al ? -35 : -22, al ? "zradil jsi spojenectví" : "porušil jsi příměří"); for (const c of aliveClans(s)) if (c.id !== b) deed(s, c.id, "zrada", al ? -9 : -5, al ? "zradil jsi vlastního spojence" : "nedodržel jsi příměří"); }
  return e;
};
const captiveActionR0_ = captiveAction;
captiveAction = function (s, cid, id, act) { const c = chr(s, id), h = c && c.cl, n = c && c.n, e = captiveActionR0_(s, cid, id, act); if (!e && h && isPlayer(s, cid)) { if (act === "propustit") deed(s, h, "cest", 12, `propustil jsi bez výkupného: ${n}`); if (act === "popravit") deed(s, h, "krev", -28, `dal jsi popravit: ${n}`); } return e; };
const applyPeaceR0_ = applyPeace;
applyPeace = function (s, w, l, items) { const n = items.filter(i => i.t === "kraj").length; applyPeaceR0_(s, w, l, items); if (isPlayer(s, w) && s.clans[l].alive) { if (n) deed(s, l, "zem", -5 - 3 * n, n === 1 ? "vzal jsi jim kraj" : "vzal jsi jim kraje"); else if (!items.length) deed(s, l, "cest", 6, "uzavřel jsi s nimi čestný mír"); } };
const exposedR0_ = exposed;
exposed = function (s, from, to, k) { const r = exposedR0_(s, from, to, k); if (isPlayer(s, from)) deed(s, to, "zrada", k === "vrah" ? -30 : -14, k === "vrah" ? "najal jsi na ně vraha" : "strojil jsi jim úklady"); return r; };
const willingR0_ = willing;
willing = function (s, from, to, typ, envoy) { const v = willingR0_(s, from, to, typ, envoy); return isPlayer(s, from) && v > -900 ? v + pamSum(s, to) * 0.5 + (PERS[persOf(s, to)].dip[typ] || 0) : v; };
const aiWarDecisionR0_ = aiWarDecision;
aiWarDecision = function (s, cid) { const C = s.clans[cid], o = C.aggr; C.aggr = o * PERS[persOf(s, cid)].war; try { return aiWarDecisionR0_(s, cid); } finally { if (s.clans[cid]) s.clans[cid].aggr = o; } };

// ---------- dopisy ----------
const powerful = (s, cid) => powerRatio(s, cid, s.player);
const LETTERS = {
  vyhruzka: { w: 4, c: (s, C) => rel(s, C.id, s.player) < -25 && !atWar(s, C.id, s.player) && powerful(s, C.id) > 0.8 && !allied(s, C.id, s.player), t: "Výhrůžný list", tx: () => "Tvoji lidé mi ničí hranice a tvá pýcha mi leží v žaludku. Pošli sto zlatých za škody, nebo si je přijdu vybrat." },
  vycitka: { w: 6, c: (s, C) => pamSum(s, C.id) <= -12, t: "List plný výčitek", tx: (s, C) => `Nezapomněl jsem, že ${toUs(worstPam(C).t)} (roku ${worstPam(C).y}). Takové věci nezahojí čas, jen činy.` },
  vdek: { w: 5, c: (s, C) => pamSum(s, C.id) >= 10, t: "List od přítele", tx: (s, C) => `Pamatuji si, že ${toUs(bestPam(C).t)}. Přijmi ode mne na důkaz přátelství malý dar.` },
  pujcka: { w: 3, c: (s, C) => rel(s, C.id, s.player) > -10 && C.gold < 500 && P(s).gold > 350 && !(P(s).loans || []).some(l => l.cl === C.id) && !atWar(s, C.id, s.player), t: "Prosba o půjčku", tx: () => "Má pokladna zeje prázdnotou. Půjč mi 150 zlatých a do roka vrátím 185." },
  spolek: { w: 4, c: (s, C) => rel(s, C.id, s.player) > 0 && !!commonFoe(s, C.id), t: "Nabídka společného tažení", init: (s, C) => ({ foe: commonFoe(s, C.id) }), tx: (s, C, e) => `Vedu válku s rodem ${s.clans[e.foe].house}. Ani tobě nejsou přáteli. Udeřme společně, každý ze své strany.` },
  varovani: { w: 3, c: (s, C) => rel(s, C.id, s.player) > 20 && !!threatTo(s), t: "Varování", init: s => ({ foe: threatTo(s) }), tx: (s, C, e) => `Moji kupci vidí v zemích rodu ${s.clans[e.foe].house} víc zbrojířů než obvykle. Mají asi ${fmtK(clanMen(s, e.foe))} mužů a o tobě nemluví hezky.` },
  hon: { w: 3, c: (s, C) => rel(s, C.id, s.player) > -5 && !atWar(s, C.id, s.player) && C.type === "dyn", t: "Pozvání na hon", tx: () => "Jeleni jsou letos silní a víno se povedlo. Přijeď na týden, promluvíme si bez písařů." },
  klaster: { w: 1.5, c: (s, C) => persOf(s, C.id) === "zboznik" && !atWar(s, C.id, s.player), t: "Prosba o zbožný dar", tx: () => "Stavíme klášter u společné hranice. Přispěješ osmdesáti zlatými a budou se tam modlit i za tvůj rod?" },
  uklad: { w: 5, c: (s, C) => persOf(s, C.id) === "lstivec" && !atWar(s, C.id, s.player) && !!richNb(s, C.id), t: "Tajný návrh", init: (s, C) => ({ foe: richNb(s, C.id) }), tx: (s, C, e) => `Po cestě kolem nás pojede berně rodu ${s.clans[e.foe].house}. Kdyby ji přepadli lupiči, o kořist bychom se rozdělili.` },
  chlouba: { w: 3, c: (s, C) => persOf(s, C.id) === "dobyvatel" && clanProvs(s, C.id).length > (C.startProvs || 0) && !atWar(s, C.id, s.player), t: "Chlubný list", tx: (s, C) => `Mám už ${clanProvs(s, C.id).length} krajů a nehodlám přestat. Radím ti, abys mi nestál v cestě.` },
};
// Stejná vzpomínka řečená ústy pisatele („jim“ → „nám“).
const toUs = t => t.replace("vyhlásil jsi jim válku", "jsi nám vyhlásil válku").replace("napadl jsi je", "jsi nás napadl").replace("postavil ses jejich nepříteli", "ses postavil našemu nepříteli").replace("strojil jsi jim", "jsi nám strojil").replace("najal jsi na ně", "jsi na nás najal").replace("vzal jsi jim", "jsi nám vzal").replace("uzavřel jsi s nimi", "jsi s námi uzavřel").replace("přišel jsi jim", "jsi nám přišel").replace("nechal jsi je", "jsi nás nechal").replace("dal jsi přepadnout jejich", "jsi dal přepadnout naši").replace("varoval jsi je", "jsi nás varoval").replace("vysmál ses jejich listu", "ses vysmál našemu listu").replace(/^(zradil|porušil|nedodržel|propustil|dal|oplatil|přispěl) jsi/, "jsi $1");
const worstPam = C => (C.pam || []).slice().sort((a, b) => a.v - b.v)[0] || { t: "mezi námi byla křivda", y: "?" }, bestPam = C => (C.pam || []).slice().sort((a, b) => b.v - a.v)[0] || { t: "jsi nám pomohl", y: "?" };
const fmtK = n => { const k = Math.max(1, Math.round(n / 1000)); return `${k} ${k < 5 ? "tisíce" : "tisíc"}`.replace(/^1 tisíce/, "tisíc"); };
function commonFoe(s, cid) { return enemiesOf(s, cid).find(f => f !== s.player && s.clans[f].alive && !atWar(s, s.player, f) && rel(s, s.player, f) < 5 && !allied(s, s.player, f) && s.clans[f].vassalOf !== s.player && P(s).vassalOf !== f && truceUntil(s, s.player, f) <= s.turn) || null; }
function threatTo(s) { const nb = new Set(clanProvs(s, s.player).flatMap(p => p.nb.map(n => s.provs[n].owner))); return [...nb].filter(o => o !== s.player && s.clans[o].alive && rel(s, s.player, o) < -20 && !atWar(s, s.player, o)).sort((a, b) => clanMen(s, b) - clanMen(s, a))[0] || null; }
function richNb(s, cid) { return aliveClans(s).filter(o => o.id !== cid && o.id !== s.player && !allied(s, s.player, o.id) && o.gold > 200).sort((a, b) => rel(s, s.player, a.id) - rel(s, s.player, b.id))[0]?.id || null; }
function letterTick(s) {
  const P_1 = P(s); if (!P_1.alive) return;
  // splátky půjček
  for (const l of (P_1.loans || []).slice()) if (s.turn >= l.due) {
    P_1.loans = P_1.loans.filter(x => x !== l); const C = s.clans[l.cl]; if (!C || !C.alive) { log(s, "Dlužník už nevládne, půjčka je ztracena.", "hospodarstvi", [s.player]); continue; }
    const pays = C.gold >= l.back && !atWar(s, l.cl, s.player) && !chance(s, persOf(s, l.cl) === "lstivec" ? 0.45 : 0.06);
    if (pays) { C.gold -= l.back; P_1.gold += l.back; log(s, `${C.house} vrátili půjčku i s úrokem: ${l.back} zl.`, "hospodarstvi", [s.player, l.cl]); } else { addRel(s, s.player, l.cl, -8); log(s, `${C.house} odmítli vrátit půjčku ${l.back} zl.`, "hospodarstvi", [s.player, l.cl]); }
  }
  if (s.turn < 3 || (s.flags.dopis || 0) > s.turn || !chance(s, 0.16 * evK(s))) return;
  const near = new Set(clanProvs(s, s.player).flatMap(p => p.nb.map(n => s.provs[n].owner))), o = [];
  for (const C of aliveClans(s)) { if (C.id === s.player || !leaderOf(s, C.id)) continue; const kw = (near.has(C.id) ? 3 : 0.6) + Math.abs(pamSum(s, C.id)) / 10 + (s.rival && s.rival.id === C.id ? 3 : 0); for (const [k, L] of Object.entries(LETTERS)) if (s.flags["dop_" + k] !== C.id && !(s.flags["dopk_" + k] > s.turn) && L.c(s, C)) o.push({ C, k, w: kw * L.w }); }
  if (!o.length) return; let x = rnd(s) * sum(o.map(q => q.w)), q = o[0]; for (const y of o) { x -= y.w; if (x <= 0) { q = y; break; } }
  s.flags.dopis = s.turn + 4; s.flags["dop_" + q.k] = q.C.id; s.flags["dopk_" + q.k] = s.turn + 14; s.events.push(Object.assign({ id: "_dopis", k: q.k, from: q.C.id, cid: q.C.leader }, LETTERS[q.k].init ? LETTERS[q.k].init(s, q.C) : {}));
}
function rulersTick(s) { pamTick(s); letterTick(s); }
