// Pomocníci (úředníci pro rutinu) a měsíční přehled.

const HELPERS = {
  stavby: { n: "Stavební písař", pay: 8, d: "Každý měsíc začne nejlevnější užitečnou stavbu, dokud v pokladně zůstává rezerva." },
  lapkove: { n: "Purkmistr cest", pay: 6, d: "Vysílá posádky na lapky, jakmile je naděje na úspěch aspoň poloviční." },
  leceni: { n: "Špitálník", pay: 6, d: "Posílá lékaře k nemocným z rodu a do krajů s nákazou." },
  objevy: { n: "Písař učenců", pay: 4, d: "Když učenci nemají úkol, zadá jim nejlevnější dostupný objev." },
  urady: { n: "Maršálek dvora", pay: 5, d: "Obsazuje prázdné dvorské úřady a kraje bez purkrabího." },
  obchod: { n: "Kupecký zástupce", pay: 7, d: "Uzavírá obchodní smlouvy a při dostatku zlata posílá hlídané karavany." },
};
const HELP_BUILD = ["dul", "mlyny", "trznice", "mesto", "kostel", "vinice", "veze", "klaster", "predmesti", "spital", "hrebcin", "pristav"];
const helpOn = (s, k) => !!(P(s).help || {})[k];
const helpPay = s => sum(Object.keys(HELPERS).filter(k => helpOn(s, k)).map(k => HELPERS[k].pay));
const helpReserve = s => (P(s).helpRes != null ? P(s).helpRes : 300);
function setHelper(s, k, on) { if (!HELPERS[k]) return "Takový pomocník není."; const C = P(s); C.help = C.help || {}; if (on) C.help[k] = 1; else delete C.help[k]; return null; }
function setHelpReserve(s, v) { P(s).helpRes = clamp(Math.round(+v) || 0, 0, 5000); return null; }
const clanBudgetH0_ = clanBudget;
clanBudget = function (s, cid) { const b = clanBudgetH0_(s, cid); if (isPlayer(s, cid)) { const h = helpPay(s); if (h) { b.ex.pomocnici = h; b.net = r1(b.net - h); } } return b; };

// Vrátí seznam vět o tom, co pomocníci zařídili.
function helperTick(s) {
  const C = P(s), out = [], me_ = s.player; if (!C.alive || !C.help) return out;
  const free = clanProvs(s, me_).filter(p => !p.siege && !p.occ), rich = () => C.gold - helpReserve(s);
  if (helpOn(s, "leceni")) {
    for (const c of sickPool(s, me_)) if (c.ill && (c.dyn || c.id === C.leader) && c.ill.t !== s.turn) { const k = rich() >= CURES.lekar.cost ? "lekar" : "modlitby"; if (!cure(s, c.id, k)) out.push(c.ill ? `${CURES[k].n}: ${c.n} se zatím neuzdravuje.` : `${c.n} se uzdravuje.`); }
    for (const p of free) if (p.epi && rich() >= 80 && !healEpi(s, p.id)) out.push(`Lékaři odjeli do kraje ${p.n}.`);
  }
  if (helpOn(s, "lapkove")) for (const p of free) if (p.band && p.bandT !== s.turn && men(p.troops) >= 300 && bandChance(s, p) >= 0.5 && rich() >= 50) { const b = p.band; if (!doBandits(s, p.id, "vyhnat")) out.push(p.band < b * 0.5 ? `Kraj ${p.n} je vyčištěn od lapků.` : `Výprava proti lapkům v kraji ${p.n} se nezdařila.`); }
  if (helpOn(s, "urady")) {
    for (const k of Object.keys(OFFICES)) if (!officeHolder(s, me_, k)) { const used = new Set(Object.values(C.offices || {})), c = officers(s, me_).filter(x => x.id !== C.leader && !x.army && !used.has(x.id) && x.loy >= 40).sort((a, b) => st(b, OFFICES[k].stat) - st(a, OFFICES[k].stat))[0]; if (c && !setOffice(s, me_, k, c.id)) out.push(`${OFFICES[k].n}: úřad převzal ${c.n}.`); }
    for (const p of free) if (!p.lord || !chr(s, p.lord)) { const c = officersIn(s, p.id).filter(x => !x.army && x.id !== C.leader).sort((a, b) => st(b, "spr") - st(a, "spr"))[0]; if (c) { if (!makeLord(s, me_, p.id, c.id)) out.push(`Purkrabím v kraji ${p.n} je ${c.n}.`); continue; }
      const x = officers(s, me_).find(o => !o.army && o.id !== C.leader && o.acted !== s.turn && s.provs[o.loc] && s.provs[o.loc].owner === me_ && s.provs[o.loc].lord !== o.id && officersIn(s, o.loc).length > 1); if (x && !doCmd(s, me_, x.id, "presun", p.id)) out.push(`${x.n} odjel spravovat kraj ${p.n}.`); }
  }
  if (helpOn(s, "objevy") && !C.res.cur) { const t = Object.keys(TECHS).filter(x => techAvail(s, me_, x)).sort((a, b) => techCost(s, me_, a) - techCost(s, me_, b))[0]; if (t && !setResearch(s, me_, t)) out.push(`Učenci začali bádat: ${TECHS[t].n}.`); }
  if (helpOn(s, "obchod")) {
    if (rich() >= 80) { const o = aliveClans(s).filter(x => !canTreaty(s, x.id)).sort((a, b) => treatyGold(s, b.id) - treatyGold(s, a.id))[0]; if (o && !signTreaty(s, o.id)) out.push(`Obchodní smlouva: ${o.house}.`); }
    if (rich() >= 500 && !(C.karav || []).length) { const k = Object.keys(CARAVANS).sort((a, b) => caravanGain(s, b) * (1 - caravanRisk(s, b, true)) - caravanGain(s, a) * (1 - caravanRisk(s, a, true)))[0]; if (!sendCaravan(s, k, 300, true)) out.push(`Vyrazila hlídaná karavana, cíl: ${CARAVANS[k].n}.`); }
  }
  if (helpOn(s, "stavby")) {
    const o = []; for (const p of free) if (!p.build) for (const b of HELP_BUILD) if (BUILD[b] && !canBuild(s, me_, p, b)) { const c = buildCost(s, me_, b, p); if (c <= rich()) o.push({ p, b, c: c * (1 + HELP_BUILD.indexOf(b) * 0.05) / (0.6 + p.v * 0.2) }); }
    o.sort((a, b) => a.c - b.c); if (o[0] && !buildDirect(s, me_, o[0].p.id, o[0].b)) out.push(`Začala stavba: ${BUILD[o[0].b].n}, kraj ${o[0].p.n}.`);
  }
  return out;
}

// ---------- co čeká na rozhodnutí ----------
// { k: klíč, sev: bad | warn | info, t: text, go: [záložka, kraj nebo rod] }
function todoList(s) {
  const out = [], C = P(s), me_ = s.player, add = (k, sev, t, tab, x) => out.push({ k, sev, t, go: [tab, x || null] }); if (!C.alive) return out;
  const ps = clanProvs(s, me_), near = p => p.owner === me_ || p.nb.some(n => s.provs[n].owner === me_);
  for (const p of ps) if (p.siege) add("obl" + p.id, "bad", `${p.n}: nepřítel obléhá hrad (${p.siege.months}. měsíc, zásoby na ${Math.max(0, p.siege.supply - p.siege.months)} měs.).`, "mapa", p.id);
  const en = s.armies.filter(a => atWar(s, a.cl, me_) && near(s.provs[a.loc]) && !(s.provs[a.loc].siege && s.provs[a.loc].owner === me_));
  if (en.length) add("voj" + en.map(a => a.id).join(), "bad", `Nepřátelská vojska u hranic: ${en.slice(0, 3).map(a => s.provs[a.loc].n).join(", ")}${en.length > 3 ? " a další" : ""}.`, "mapa", en[0].loc);
  for (const p of Object.values(s.provs)) if (p.siege && p.siege.by === me_) add("ob" + p.id + (p.dur <= 0 ? "z" : ""), "info", `Obléháš hrad v kraji ${p.n}${p.dur <= 0 ? " – hradby jsou pobořené, zteč je možná" : ""}.`, "mapa", p.id);
  const use = clanGrainUse(s, me_); if (C.grain < use * 3) add("obili", "bad", `Obilí vystačí na ${Math.floor(C.grain / Math.max(1, use))} měs.`, "hosp");
  const b = clanBudget(s, me_); if (b.net < 0 && C.gold + b.net * 6 < 0) add("zlato", "bad", `Pokladna se do půl roku vyprázdní (${Math.round(b.net)} zl měsíčně).`, "hosp");
  if (C.excom > s.turn) add("klatba", "bad", "Jsi v papežské klatbě.", "rise");
  if (!heirsOf(s, me_).length) add("dedic", "bad", "Rod nemá mužského dědice.", "rod");
  const L = leaderOf(s, me_); if (L && L.ill) add("nemoc" + L.ill.k, "bad", `${L.n}: ${ILL[L.ill.k].n.toLowerCase()}. Povolej lékaře.`, "rod"); else if (L && !L.spouse && !L.c && age(s, L) >= 16 && age(s, L) < 60) add("chot", "warn", "Panovník nemá choť. Dohodni sňatek poselstvem.", "diplo");
  const unr = ps.filter(p => p.loy < 25); if (unr.length) add("nep" + unr.map(p => p.id).join(), "warn", `Hrozí povstání: ${unr.slice(0, 4).map(p => p.n).join(", ")}.`, "kraj", unr[0].id);
  const bn = ps.filter(p => p.band > 40); if (bn.length) add("lap" + bn.map(p => p.id).join(), "warn", `Silní lapkové: ${bn.slice(0, 4).map(p => p.n).join(", ")}.`, "mapa", bn[0].id);
  const nl = ps.filter(p => !p.lord && !p.occ); if (nl.length) add("purk" + nl.map(p => p.id).join(), "warn", `Bez purkrabího: ${nl.slice(0, 4).map(p => p.n).join(", ")}.`, "kraj", nl[0].id);
  const dis = officers(s, me_).filter(c => c.loy < 30 && !c.dyn); if (dis.length) add("vaz" + dis.map(c => c.id).join(), "warn", `Nespolehliví vazalové: ${dis.slice(0, 3).map(c => c.n).join(", ")}${dis.length > 3 ? ` a ${dis.length - 3} dalších` : ""}.`, "vazalove");
  if (s.mole && s.mole.known) add("zved" + (s.mole.clues || []).length, "warn", "U dvora je cizí zvěd. Pátrej po něm.", "intriky");
  if (!C.res.cur) add("objev", "warn", "Učenci nemají úkol.", "objevy");
  if (s.hre.election && C.hre) add("volba", "info", `Volba římského krále bude za ${Math.max(0, s.hre.election - s.turn)} měs.`, "rise");
  const cap_ = Object.values(s.chars).filter(c => c.st === "cap" && c.capBy === me_); if (cap_.length) add("zaj" + cap_.length, "info", `V žaláři čekají zajatci: ${cap_.length}.`, "vojsko");
  if (!(C.goals || []).some(g => !g.done)) add("cil", "info", "Nemáš zvolený žádný cíl vlády.", "vlada");
  const R = { bad: 0, warn: 1, info: 2 }; return out.sort((x, y) => R[x.sev] - R[y.sev]);
}

// ---------- měsíční přehled ----------
const digestStat = s => ({ gold: Math.round(P(s).gold), grain: Math.round(P(s).grain), men: clanMen(s, s.player), provs: clanProvs(s, s.player).length, prestige: Math.round(P(s).prestige) });
const endTurnD0_ = endTurn;
endTurn = function (s) {
  if ((s.over && !s.over.cont) || s.events.length) return endTurnD0_(s);
  const a = digestStat(s), mark = s.log[0], y = s.year, m = s.month, old = new Set(todoList(s).map(t => t.k)), help = helperTick(s);
  const e = endTurnD0_(s); if (e) return e;
  const mine = [], world = []; let orders = 0; for (const l of s.log) { if (l === mark) break; if (l.cat === "rozkazy") { if (l.cl && l.cl.includes(s.player)) orders++; continue; } if (l.cl && l.cl.includes(s.player)) { if (mine.length < 14) mine.push({ t: l.txt, c: l.cat }); } else if (["valka", "rise", "rod", "cirkev"].includes(l.cat) && world.length < 5) world.push({ t: l.txt, c: l.cat }); }
  const todo = todoList(s); s.digest = { y, m, a, b: digestStat(s), orders, mine, world, help, nw: todo.filter(t => !old.has(t.k)).map(t => t.k), hot: todo.some(t => t.sev !== "info" && !old.has(t.k)) || mine.some(l => ["valka", "povstani"].includes(l.c)) };
  return null;
};
