// Obléhání jako hra: podkopy, vyjednávání, zrada u brány, pustošení a na druhé straně výpady a pašování zásob.

const SIEGE_ACT = {
  podkop: { n: "Podkop pod hradby", cost: 80, d: "Havíři kopou tři měsíce (s horním právem dva). Pak se zřítí kus hradeb a zteč je mnohem snazší. Obránci ho mohou objevit." },
  vyjednat: { n: "Vyjednávat o vydání", cost: 0, d: "Posádka slíbí hrad vydat, nepřijde-li pomoc do dvou měsíců. Odejde se zbraněmi a kraj neutrpí." },
  zrada: { n: "Podplatit strážného", cost: 120, d: "Někdo v noci otevře branku. Pomáhá síť zvědů a nevěrný purkrabí. Zlato je pryč, i když to nevyjde." },
  pustosit: { n: "Pustošit okolí", cost: 0, d: "Zásoby hradu klesnou o měsíc a vojsko získá 40 obilí. Kraj zchudne, lid i papež to ponesou těžce." },
};
const SIEGE_DEF = {
  vypad: { n: "Noční výpad", d: "Posádka zničí podkop a zapálí tábor. Když neuspěje, přijde o muže." },
  zasoby: { n: "Propašovat zásoby (60 zl, 60 obilí)", d: "Hrad vydrží o dva měsíce déle, pokud vozy projdou." },
  opravit: { n: "Zazdít trhliny (40 zl)", d: "Hradby získají 25 bodů, nejvýš do původní síly." },
  vydat: { n: "Vydat hrad za volný odchod", d: "Kraj padne, ale posádka i vazalové odejdou do sídla." },
};
const siegeLeft = p => Math.max(0, p.siege.supply - p.siege.months);
const garRatio = (s, a, p) => men(a.t) / Math.max(1, men(p.troops));
function siegeChance(s, a, p, k) {
  const L = chr(s, p.lord), S_ = p.siege, best = Math.max(0, ...a.cmds.map(id => st(chr(s, id), "roz")));
  if (k === "vyjednat") return clamp(0.05 + S_.months * 0.06 + Math.min(0.25, garRatio(s, a, p) * 0.04) + (S_.breach ? 0.25 : 0) + (siegeLeft(p) <= 1 ? 0.2 : 0) + (best - 50) / 250 - (L ? (L.loy - 60) / 200 : -0.1), 0.03, 0.9);
  if (k === "zrada") return clamp(0.12 + spyLvl(s, a.cl) * 0.08 + (L ? (60 - L.loy) / 120 : 0.12) + S_.months * 0.015, 0.03, 0.7);
  if (k === "vypad") return clamp(0.35 + (0.35 - men(a.t) / Math.max(1, men(p.troops)) / 20) + (p.train - 50) / 200 + (L ? (st(L, "uda") - 50) / 200 : 0), 0.08, 0.8);
  return 1;
}
function garrisonLeaves(s, p) { const C = s.clans[p.owner], to = s.provs[C.capital] && C.capital !== p.id ? s.provs[C.capital] : clanProvs(s, p.owner).find(q => q.id !== p.id && !q.occ && !q.siege); if (to && !to.occ && !to.siege) { for (const k of TROOP_IDS) { to.troops[k] = (to.troops[k] || 0) + (p.troops[k] || 0); p.troops[k] = 0; } for (const c of officersIn(s, p.id)) if (!c.army) c.loc = to.id; } }
function siegeOf(s, aid) { const a = s.armies.find(x => x.id === aid), p = a && s.provs[a.loc]; return p && p.siege && p.siege.army === a.id ? { a, p } : null; }
function siegeAct(s, aid, k) {
  const o = siegeOf(s, aid), X = SIEGE_ACT[k]; if (!o || !X) return "Toto vojsko nic neobléhá."; const { a, p } = o, S_ = p.siege, cid = a.cl; if (!isPlayer(s, cid)) return "Není to tvé vojsko.";
  if (S_.actT === s.turn) return "Tento měsíc už se u hradu jednalo."; if (S_.pact) return "Platí dohoda o vydání hradu."; if (k === "podkop" && (S_.mine != null || S_.breach)) return S_.breach ? "Hradby už jsou proražené." : "Podkop už se kope.";
  if (k === "podkop" && p.ter === "p") return "V podmáčené půdě u moře nelze kopat."; if (X.cost && !pay(s, cid, X.cost)) return `Potřebuješ ${X.cost} zl.`; S_.actT = s.turn; const T = s.clans[p.owner];
  if (k === "podkop") { S_.mine = 0; log(s, `Havíři začali podkop pod hradem v kraji ${p.n}.`, "valka", [cid, p.owner]); return null; }
  if (k === "pustosit") { S_.supply = Math.max(0, S_.supply - 1); a.grain = (a.grain || 0) + 40; p.pop = r1(p.pop * 0.96); p.agri = Math.max(0, p.agri - 4); p.loy = Math.max(0, p.loy - 8); s.clans[cid].prestige = Math.max(0, s.clans[cid].prestige - 3); s.pope.op[cid] = (s.pope.op[cid] || 0) - 2; log(s, `Vojsko pustoší kraj ${p.n}, aby hrad vyhladovělo.`, "valka", [cid, p.owner]); return null; }
  const ok = chance(s, siegeChance(s, a, p, k));
  if (k === "vyjednat") { if (ok) { S_.pact = 2; log(s, `Posádka v kraji ${p.n} vydá hrad do dvou měsíců, nepřijde-li jí pomoc.`, "valka", [cid, p.owner]); } else log(s, `Posádka v kraji ${p.n} vyjednávání odmítla.`, "valka", [cid, p.owner]); return null; }
  if (ok) { log(s, `Zrádce otevřel v noci branku hradu v kraji ${p.n}!`, "valka", [cid, p.owner]); loseMen(p.troops, Math.round(men(p.troops) * 0.5)); conquer(s, a, p); } else { log(s, `Podplacený strážný v kraji ${p.n} zlato vzal a bránu neotevřel.`, "valka", [cid, p.owner]); if (T && p.lord && chr(s, p.lord)) chr(s, p.lord).loy = Math.min(100, chr(s, p.lord).loy + 3); }
  return null;
}
function siegeDef(s, pid, k) {
  const p = s.provs[pid]; if (!p || !p.siege || !isPlayer(s, p.owner) || p.occ) return "Tvůj hrad tu nikdo neobléhá."; const S_ = p.siege, a = s.armies.find(x => x.id === S_.army); if (!a) return "Obléhatelé odtáhli."; if (S_.defT === s.turn && k !== "vydat") return "Tento měsíc už posádka jednala.";
  if (k === "vypad") {
    if (men(p.troops) < 150) return "Na výpad je třeba aspoň 150 mužů."; const ok = chance(s, siegeChance(s, a, p, "vypad")); S_.defT = s.turn;
    if (ok) { loseMen(a.t, Math.round(men(a.t) * (0.06 + rnd(s) * 0.07))); a.morale = Math.max(5, a.morale - 14); if (S_.mine != null) S_.mine = null; loseMen(p.troops, Math.round(men(p.troops) * 0.04)); P(s).prestige += 3; log(s, `Noční výpad z hradu v kraji ${p.n} se vydařil, tábor nepřítele hoří.`, "valka", [s.player, a.cl]); if (men(a.t) < 100 || a.morale < 15) { p.siege = null; armyHome(s, a); } }
    else { loseMen(p.troops, Math.round(men(p.troops) * 0.16)); log(s, `Výpad v kraji ${p.n} byl odražen.`, "valka", [s.player, a.cl]); } return null;
  }
  if (k === "zasoby") { if (P(s).grain < 60) return "Chybí 60 obilí."; if (!pay(s, s.player, 60)) return "Potřebuješ 60 zl."; S_.defT = s.turn; P(s).grain -= 60; const ok = chance(s, 0.62); if (ok) S_.supply += 2; log(s, ok ? `Vozy s obilím se dostaly do hradu v kraji ${p.n}.` : `Vozy pro hrad v kraji ${p.n} padly do rukou nepřítele.`, "valka", [s.player, a.cl]); return null; }
  if (k === "opravit") { if (p.dur >= durMax(s, p)) return "Hradby jsou celé."; if (!pay(s, s.player, 40)) return "Potřebuješ 40 zl."; S_.defT = s.turn; p.dur = Math.min(durMax(s, p), p.dur + 25); if (S_.breach && p.dur > durMax(s, p) * 0.5) S_.breach = 0; return null; }
  if (k === "vydat") { garrisonLeaves(s, p); log(s, `Posádka vydala hrad v kraji ${p.n} a odešla se zbraněmi.`, "valka", [s.player, a.cl]); conquer(s, a, p); return null; }
  return "Neznámý rozkaz.";
}
// Průběh podkopu a dohody; volá se před běžným měsícem obléhání.
const siegeTurn0_ = siegeTurn;
siegeTurn = function (s, a, p) {
  const S_ = p.siege && p.siege.army === a.id ? p.siege : null, mine_ = isPlayer(s, a.cl), me_ = isPlayer(s, p.owner);
  if (S_) {
    if (!mine_ && me_ && S_.mine == null && !S_.breach && p.ter !== "p" && S_.months >= 1 && chance(s, 0.09)) S_.mine = 0;
    if (S_.mine != null) {
      if (chance(s, me_ ? 0.1 : 0.12)) { S_.mine = null; loseMen(a.t, 40); if (mine_ || me_) log(s, `Obránci hradu v kraji ${p.n} objevili podkop a zasypali ho.`, "valka", [a.cl, p.owner]); }
      else if (++S_.mine >= (hasTech(s, a.cl, "hornictvi") ? 2 : 3)) { S_.mine = null; S_.breach = 1; p.dur = Math.round(p.dur * 0.3); if (mine_ || me_) log(s, `Podkop se zřítil a s ním kus hradeb v kraji ${p.n}.`, "valka", [a.cl, p.owner]); }
      else if (me_ && S_.mine === 1) log(s, `Stráže v kraji ${p.n} slyší pod hradbami kopání.`, "valka", [p.owner]);
    }
    if (S_.pact) {
      const help = s.armies.some(x => x.loc === p.id && x.id !== a.id && atWar(s, x.cl, a.cl));
      if (help) { S_.pact = 0; log(s, `Hradu v kraji ${p.n} přišla pomoc, dohoda o vydání padla.`, "valka", [a.cl, p.owner]); }
      else if (--S_.pact <= 0) { garrisonLeaves(s, p); log(s, `Posádka v kraji ${p.n} dodržela slovo a hrad vydala.`, "valka", [a.cl, p.owner]); conquer(s, a, p); if (p.owner !== a.cl) p.loy = Math.min(100, p.loy + 8); return; }
      else { S_.months++; return; }
    }
    if (me_ && !mine_ && !S_.asked && S_.months >= 2 && siegeLeft(p) <= 1 && !s.events.some(e => e.id === "_vydat")) { S_.asked = 1; s.events.push({ id: "_vydat", pid: p.id, by: a.cl }); }
    if (mine_ && men(p.troops) > men(a.t) * 0.2 && men(p.troops) > 150 && chance(s, 0.07)) { loseMen(a.t, Math.round(men(a.t) * 0.05)); a.morale = Math.max(10, a.morale - 8); if (S_.mine != null) S_.mine = null; log(s, `Posádka v kraji ${p.n} podnikla noční výpad na tvůj tábor.`, "valka", [a.cl, p.owner]); }
  }
  siegeTurn0_(s, a, p);
};
const garrisonSide0_ = garrisonSide;
garrisonSide = function (s, p, castle) { const g = garrisonSide0_(s, p, castle); if (castle && p.siege && p.siege.breach) g.castle = Math.max(0, g.castle - 2); return g; };
