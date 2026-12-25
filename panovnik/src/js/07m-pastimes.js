// Kratochvíle panovníka: lov, svatá cesta, oslavy, ples, šachy a lázně. Vlastní průběh mají v událostech 09i.
delete DEEDS.objezd; // nahradil ho skutečný objezd země (07k)
Object.assign(DEEDS, {
  hon: { n: "Knížecí lov", art: "les", cost: 0, cd: 2, d: "Vybereš si zvěř: od klidného lovu se sokolem až po medvěda. Čím větší zvíře, tím větší sláva i nebezpečí.", go: s => { s.events.push({ id: "_lov" }); return "Lovčí už drží psy."; } },
  svata: { n: "Svatá cesta", art: "procesi", cost: 0, cd: 60, d: "Řím, Santiago, nebo Jeruzalém. Panovník odjede na mnoho měsíců, vrátí se s požehnáním – pokud se vrátí.", go: s => { s.events.push({ id: "_svatacesta" }); return "Poutnický plášť je připraven."; } },
  oslava: { n: "Velká oslava", art: "hudba", cost: 0, cd: 12, d: "Slavnost pro dvůr, město, nebo celou zemi. Čím větší, tím dražší.", go: s => { s.events.push({ id: "_oslava" }); return "Maršálek dvora počítá sudy."; } },
  ples: { n: "Dvorský ples", art: "hudba", cost: 120, cd: 8, d: "Sjedou se sousední rody: vztah se třemi z nich vzroste. Občas přeskočí jiskra, nebo urážka.", go: s => { s.events.push({ id: "_ples", r: chance(s, 0.25) ? "urazka" : "ok" }); return "Sál září svíčkami."; } },
  sachy: { n: "Partie šachu", art: "uceni", cost: 0, cd: 3, d: "Souboj rozumu s nejchytřejším z vazalů. Výhra těší panovníka, prohra vazala.", go: s => { const L = leaderOf(s, s.player), f = officers(s, s.player).filter(c => c.id !== L.id).sort((a, b) => st(b, "roz") - st(a, "roz"))[0]; if (!f) return "Není s kým hrát."; const win = st(L, "roz") + rnd(s) * 50 > st(f, "roz") + rnd(s) * 50; if (win) { P(s).prestige += 4; P(s).res.pts += 6; return `${L.n} dal vazalovi jménem ${f.n} mat (prestiž +4, učenost +6).`; } f.loy = Math.min(100, f.loy + 8); return `Vyhrává ${f.n} a jeho věrnost roste (+8).`; } },
  lazen: { n: "Lázně", art: "klaster", cost: 30, cd: 4, d: "Zdraví panovníka +12. Lazebnice donesou i leckterý drb.", go: s => { const L = leaderOf(s, s.player); L.hp = Math.min(100, L.hp + 12); if (s.plots && chance(s, 0.35)) { const pl = s.plots.find(p => !p.known); if (pl) { pl.known = true; return "Panovník si odpočinul a zaslechl víc, než měl: na dvoře se chystá spiknutí!"; } } return "Panovník si odpočinul (zdraví +12)."; } },
});
const deedCd = (s, k) => Math.max(0, ((P(s).deedCd || {})[k] || 0) - s.turn);
// proč teď čin nejde vykonat
function deedBlock(s, k) {
  const C = P(s); if (C.trip) return "Panovník je na objezdu země."; if (C.pil) return `Panovník je na svaté cestě (ještě ${C.pil.left} měs.).`; const L = leaderOf(s, s.player);
  if (k === "svata" && L && (age(s, L) < 16 || L.army)) return "Panovník teď odjet nemůže."; return deedCd(s, k) ? `Znovu až za ${deedCd(s, k)} měs.` : null;
}

// ---------- lov ----------
const PREY = { sokol: { n: "Sokolnictví na bažanty", pr: 2, risk: 0, hard: 0 }, jelen: { n: "Jelen", pr: 5, risk: 0.04, hard: 0.15 }, kanec: { n: "Kanec", pr: 11, risk: 0.14, hard: 0.35 }, medved: { n: "Medvěd", pr: 24, risk: 0.28, hard: 0.55 } };
const huntChance = (s, k) => clamp(0.95 - PREY[k].hard + (st(leaderOf(s, s.player), "uda") - 50) / 160 + 0.15 * retQ(s, "lovci"), 0.1, 0.97);
function hunt(s, k) {
  const X = PREY[k], L = leaderOf(s, s.player), C = P(s); if (k === "sokol") { L.hp = Math.min(100, L.hp + 5); C.prestige += 2; return "Klidný den v sedle. Zdraví +5, prestiž +2." + addColl(s, "trof", k, rint(s, 20, 100)); }
  let m; if (chance(s, huntChance(s, k))) { const v = X.pr + lawOf(s, s.player, "lesy") * 2; C.prestige += v; for (const c of officersIn(s, L.loc)) if (c.id !== L.id) c.loy = Math.min(100, c.loy + 3 + (setLv(s, "trof") === 2 ? 2 : 0)); m = `Úlovek je doma, prestiž +${v} a pánové v sídle +3 věrnosti.` + addColl(s, "trof", k, rint(s, 20, 80) + Math.round(20 * retQ(s, "lovci"))); } else m = "Zvěř unikla a psi se vrátili s prázdnou.";
  if (chance(s, X.risk * (1 - 0.4 * retQ(s, "lovci")))) { L.hp = Math.max(8, L.hp - rint(s, 10, 22)); if (!L.ill && chance(s, 0.4)) { L.ill = { k: "rana" }; m += ` ${L.n} byl zraněn a rána se zanítila.`; } else m += ` ${L.n} byl zraněn.`; } return m;
}

// ---------- svatá cesta ----------
const HOLY = {
  rim: { n: "Řím", cost: 250, m: 6, pope: 18, pr: 15, risk: 0.05 }, santiago: { n: "Santiago de Compostela", cost: 450, m: 10, pope: 24, pr: 32, risk: 0.09 }, jeruzalem: { n: "Jeruzalém", cost: 900, m: 16, pope: 40, pr: 75, risk: 0.17 },
};
function pilgrimage(s, k) { const C = P(s), H = HOLY[k]; C.gold -= H.cost; C.pil = { k, left: H.m, who: C.leader }; news(s, `${leaderOf(s, s.player).n} se vydal na svatou cestu (${H.n}). Vládne dvorská rada.`, "panovnik", [s.player]); return `Návrat asi za ${H.m} měsíců. Bez panovníka klesá vazalům věrnost.`; }
function pilgrimTick(s) {
  const C = P(s), T = C.pil; if (!T) return; const L = chr(s, T.who), H = HOLY[T.k]; if (!L || L.id !== C.leader || L.st !== "off") { C.pil = null; return; }
  for (const c of officers(s, s.player)) if (!c.dyn && c.id !== L.id) c.loy = Math.max(0, c.loy - 0.4);
  if (chance(s, 0.03) && !L.ill) fallIll(s, L, "horecka"); if (--T.left > 0) return; C.pil = null; const got = HOLY_FROM[T.k].map(h => addColl(s, "svate", h)).join("");
  if (chance(s, H.risk * (L.hp < 40 ? 2 : 1))) { s.events.push({ id: "_poutnik", k: T.k, bad: 1, got }); L.hp = Math.max(8, L.hp - 30); C.prestige += Math.round(H.pr / 2); s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + H.pope / 2); return; }
  C.prestige += H.pr; C.piety = (C.piety || 0) + H.pope; s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + H.pope); if (C.excom > s.turn) C.excom = 0; for (const p of clanProvs(s, s.player)) p.loy = Math.min(100, p.loy + 4); mod(s, "duchovni", 10, 24, "Svatá cesta panovníka"); s.events.push({ id: "_poutnik", k: T.k, got });
}

// ---------- oslavy ----------
const FEASTS = {
  dvur: { n: "Hody pro dvůr", cost: () => 100, d: "vazalové +5 věrnosti", e: s => { for (const c of officers(s, s.player)) c.loy = Math.min(100, c.loy + 5); P(s).prestige += 4; } },
  mesto: { n: "Slavnost v sídelním městě", cost: () => 220, d: "sídlo +12 spokojenosti, měšťané +6 na rok, prestiž +8", e: s => { const p = s.provs[P(s).capital]; if (p) p.loy = Math.min(100, p.loy + 12); mod(s, "mestane", 6, 12, "Městská slavnost"); P(s).prestige += 8; } },
  zeme: { n: "Radovánky v celé zemi", cost: s => 150 + clanProvs(s, s.player).length * 35, d: "všechny kraje +7 spokojenosti, sedláci +6 na rok, prestiž +20", e: s => { for (const p of clanProvs(s, s.player)) if (!p.occ) p.loy = Math.min(100, p.loy + 7); mod(s, "sedlaci", 6, 12, "Radovánky"); P(s).prestige += 20; } },
};
