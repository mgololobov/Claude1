// Manželka panovníka, zkušenosti velitelů a cíle vlády.

// ---------- manželka ----------
const AGENDA = {
  rodina: { n: "Myslí na děti a rod", ask: "Prosí, abys věnoval víc času dětem a najal jim lepší učitele.", cost: 70, good: s => { for (const c of Object.values(s.chars)) if (c.cl === s.player && c.st === "kid" && c.dyn) { const k = pick(s, STAT_IDS); c[k] = Math.min(90, (c[k] || 15) + 2); } } },
  vira: { n: "Zbožná duše", ask: "Prosí o založení nadace pro chudé a nemocné.", cost: 110, good: s => { s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 5); mod(s, "duchovni", 3, 12, "Nadace panovnice"); } },
  moc: { n: "Touží po vlivu", ask: "Žádá místo v radě a slovo při jmenování úředníků.", cost: 0, good: s => { const Q = P(s).queen; Q.inf = Math.min(100, Q.inf + 18); } },
  umeni: { n: "Miluje umění", ask: "Prosí, abys pozval pěvce a malíře z ciziny.", cost: 90, good: s => { P(s).prestige += 12; } },
  domov: { n: "Stýská se jí po domově", ask: "Prosí, abys poslal dary jejímu rodu.", cost: 80, good: s => { const o = queenHome(s); if (o) addRel(s, s.player, o, 12); } },
};
const queenOf = s => { const L = P(s).alive && leaderOf(s, s.player), q = L && L.spouse && chr(s, L.spouse); return q && q.st !== "dead" ? q : null; };
const queenHome = s => { const q = queenOf(s); return q && q.origin && q.origin !== s.player && s.clans[q.origin] && s.clans[q.origin].alive ? q.origin : null; };
function queenState(s) { const C = P(s), q = queenOf(s); if (!q) { C.queen = null; return null; } if (!C.queen || C.queen.id !== q.id) C.queen = { id: q.id, mood: rint(s, 48, 68), inf: 20, ag: pick(s, Object.keys(AGENDA).filter(k => k !== "domov" || q.origin && q.origin !== s.player && s.clans[q.origin])) }; return C.queen; }
const QACT = {
  cas: { n: "Strávit čas spolu", cost: 0, d: "nálada +8" }, dar: { n: "Šperk nebo látka", cost: 60, d: "nálada +12" },
  rada: { n: "Přizvat ji do rady", cost: 0, d: "vliv +12, nálada +3, panská strana −3" }, posel: { n: "Poslat ji jednat", cost: 40, d: "vztah s jejím rodem nebo se sousedem vzroste podle jejího rozumu" },
};
function queenAct(s, k) {
  const Q = queenState(s), q = queenOf(s), X = QACT[k]; if (!Q || !X) return "Panovník nemá manželku."; if (Q.t === s.turn) return "Tento měsíc už jste spolu něco podnikli."; if (P(s).trip || P(s).pil) return "Panovník je na cestách."; if (k === "posel" && Q.mood < 35) return "S takovou náladou nikam nepojede."; if (!pay(s, s.player, X.cost)) return "Málo zlata."; Q.t = s.turn; let m = "";
  if (k === "cas") { Q.mood = Math.min(100, Q.mood + 8); m = "Strávili jste spolu klidný večer."; } if (k === "dar") { Q.mood = Math.min(100, Q.mood + 12); m = "Dar ji potěšil."; } if (k === "rada") { Q.inf = Math.min(100, Q.inf + 12); Q.mood = Math.min(100, Q.mood + 3); partyMove(s, "panska", -3); m = "Její slovo má v radě větší váhu."; }
  if (k === "posel") { const to = queenHome(s) || (aliveClans(s).filter(o => o.id !== s.player && !atWar(s, s.player, o.id)).sort((a, b) => rel(s, s.player, a.id) - rel(s, s.player, b.id))[0] || {}).id, v = Math.round(5 + st(q, "roz") / 7); if (to) { addRel(s, s.player, to, v); m = `${q.n} jednala s rodem ${s.clans[to].house} (vztah +${v}).`; } }
  log(s, m, "panovnik", [s.player]); return null;
}
function queenTick(s) {
  const Q = queenState(s); if (!Q) return; const C = P(s), q = queenOf(s), L = leaderOf(s, s.player);
  Q.mood = clamp(Q.mood + (55 + bondSum(s, q, L.id) - Q.mood) * 0.04 - (C.trip || C.pil ? 0.6 : 0), 0, 100); Q.inf = Math.max(10, Q.inf - 0.3);
  if (Q.mood > 65) { C.prestige += 0.3; L.hp = Math.min(100, L.hp + 0.5); } if (C.mp) C.mp.adm = Math.min(999, C.mp.adm + Q.inf * st(q, "spr") / 6000); // rada v zákulisí
  const h = queenHome(s); if (h && Q.mood < 25) addRel(s, s.player, h, -1); if (s.events.some(e => /^_kral/.test(e.id)) || age(s, q) < 15) return;
  if (Q.mood < 22 && chance(s, 0.08)) s.events.push({ id: "_kralhadka", cid: q.id }); else if (chance(s, 0.03 * evK(s))) s.events.push({ id: "_kralprosba", cid: q.id }); else if (Q.inf > 40 && chance(s, 0.03 * evK(s))) s.events.push({ id: "_kralrada", cid: q.id });
}

// ---------- zkušenosti velitelů ----------
const VETERAN = [[0, "Nováček"], [3, "Ostřílený"], [8, "Zkušený velitel"], [15, "Slavný vojevůdce"], [26, "Legenda"]];
const vetLv = c => { let l = 0; VETERAN.forEach(([x], i) => { if ((c && c.xp || 0) >= x) l = i; }); return l; };
const vetMult = c => 1 + 0.03 * vetLv(c);
const nickOf = c => (c && c.nick ? ` „${c.nick}“` : "");
const NICK = [[(c, w) => w.siege >= 3, "Bořitel hradů"], [(c, w) => w.few >= 2, "Lev"], [(c, w) => w.win >= 5 && !w.loss, "Neporažený"], [(c, w) => w.loss >= 4 && w.win < 2, "Smolař"], [(c, w) => w.def >= 3, "Štít země"], [(c, w) => w.win >= 4 && c.traits.includes("kruty"), "Krvavý"], [(c, w) => w.win >= 4 && c.traits.includes("lstivy"), "Liška"], [(c, w) => w.win >= 4 && c.traits.includes("silny"), "Železná ruka"], [(c, w) => w.win >= 6, "Vítěz"]];
function gainXp(s, b, aWins) {
  for (const [side, win, me_, foe] of [[b.A, aWins, b.start.a, b.start.b], [b.B, !aWins, b.start.b, b.start.a]]) for (const id of side.cmds) {
    const c = chr(s, id); if (!c || c.st === "dead") continue; const l0 = vetLv(c), w = c.war = c.war || { win: 0, loss: 0, siege: 0, few: 0, def: 0 }; if (me_ + foe < 200) continue; c.xp = (c.xp || 0) + (win ? 2 : 1) + (foe > me_ * 1.3 && win ? 1 : 0); w[win ? "win" : "loss"]++; if (win && b.kind === "zteč") w[side === b.A ? "siege" : "def"]++; if (win && foe > me_ * 1.2) w.few++;
    const own = c.cl === s.player; if (own && vetLv(c) > l0) log(s, `${c.n} získává zkušenosti: ${VETERAN[vetLv(c)][1].toLowerCase()} (síla vojska pod jeho velením +${vetLv(c) * 3} %).`, "valka", [s.player]);
    if (!c.nick) { const N = NICK.find(([f]) => f(c, w)); if (N) { c.nick = N[1]; if (N[1] !== "Smolař") c.merit += 10; if (own) log(s, `Vojáci začali říkat veliteli ${c.n} „${c.nick}“.`, "valka", [s.player]); } }
  }
}

// ---------- cíle vlády ----------
const GOALS = {
  rozmach: { n: "Rozšířit zemi", y: 15, v: s => clanProvs(s, s.player).length, add: 4, d: "získat o 4 kraje víc než dnes", pr: 80 }, mir: { n: "Léta míru", y: 12, v: s => P(s).peaceM || 0, to: 60, d: "vládnout 60 měsíců bez války", pr: 60 },
  bohatstvi: { n: "Kvetoucí země", y: 15, v: s => clanDev(s, s.player), mul: 1.25, d: "zvýšit celkový rozvoj krajů o čtvrtinu", pr: 60 }, mesta: { n: "Síť měst", y: 15, v: s => specKinds(s, s.player).size, to: 4, d: "mít čtyři různá zaměření měst", pr: 50 },
  veda: { n: "Dvůr učenců", y: 15, v: s => Object.values(P(s).techs).filter(Boolean).length, add: 6, d: "objevit 6 nových věcí", pr: 60 }, dynastie: { n: "Pevná dynastie", y: 20, v: s => Object.values(s.chars).filter(c => c.cl === s.player && c.dyn && c.st !== "dead" && c.father === P(s).leader).length, add: 2, d: "mít o dvě děti panovníka víc", pr: 50 },
  dilo: { n: "Zanechat dílo", y: 20, v: s => Object.values(P(s).works || {}).filter(Boolean).length, add: 1, d: "dokončit velké dílo", pr: 70 }, vazalove: { n: "Věrní vazalové", y: 10, v: s => { const o = officers(s, s.player).filter(c => !c.dyn); return o.length ? Math.round(sum(o.map(c => c.loy)) / o.length) : 0; }, to: 80, d: "průměrná věrnost vazalů 80", pr: 50 },
  sbirka: { n: "Sběratel", y: 15, v: s => Object.keys(setOf(s, "trof")).length + Object.keys(setOf(s, "svate")).length, add: 6, d: "rozšířit sbírky o 6 kusů", pr: 40 }, sok: { n: "Pokořit soka", y: 15, v: s => { const r = s.rival && s.clans[s.rival.id || s.rival]; return r && r.alive && clanPower(s, r.id) > 0 ? Math.min(200, Math.round(clanPower(s, s.player) / clanPower(s, r.id) * 100)) : 200; }, to: 150, d: "být o polovinu silnější než úhlavní sok", pr: 80, c: s => !!s.rival },
};
const GOAL_MAX = 3;
function pickGoal(s, k) { const C = P(s), G = GOALS[k]; C.goals = C.goals || []; if (!G) return "Neznámý cíl."; if (C.goals.filter(g => !g.done).length >= GOAL_MAX) return `Nejvýš ${GOAL_MAX} cíle najednou.`; if (C.goals.some(g => g.k === k)) return "Tento cíl už sis zvolil."; const v = G.v(s), to = G.to || (G.mul ? Math.ceil(v * G.mul) : v + G.add); if (v >= to) return "Toho už jsi dosáhl."; C.goals.push({ k, from: v, to, until: s.turn + G.y * 12 }); log(s, `Nový cíl vlády: ${G.n} (${G.d}).`, "panovnik", [s.player]); return null; }
function goalTick(s) {
  const C = P(s); if (!C.alive) return; C.peaceM = enemiesOf(s, s.player).length ? 0 : (C.peaceM || 0) + 1;
  for (const g of C.goals || []) { if (g.done) continue; const G = GOALS[g.k]; if (G.v(s) >= g.to) { g.done = 1; g.y = s.year; C.prestige += G.pr; changeStab(s, s.player, 1, "splněný cíl vlády"); s.events.push({ id: "_cil", k: g.k, ok: 1 }); } else if (s.turn >= g.until) { g.done = -1; g.y = s.year; C.prestige = Math.max(0, C.prestige - 15); s.events.push({ id: "_cil", k: g.k }); } }
}
function reignTick(s) { if (!P(s).alive) return; queenTick(s); goalTick(s); }
