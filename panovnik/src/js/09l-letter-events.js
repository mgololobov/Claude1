// Dopisy cizích panovníků: volby odpovědí. Text se skládá z povahy pisatele a druhu dopisu (07t-rivals.js).
const L_ = (t, e, ok, d) => ({ t, e, ok, d });
const canPay = g => s => P(s).gold >= g;
const paid = (s, e, g) => { P(s).gold -= g; if (s.clans[e.from].alive) s.clans[e.from].gold += g; };
const LETTER_CH = {
  vyhruzka: [
    L_("Zaplatit sto zlatých", (s, e) => { paid(s, e, 100); addRel(s, s.player, e.from, 14); P(s).prestige = Math.max(0, P(s).prestige - 5); return "Spokojeně si zlato přepočítali. Na dvoře se šeptá o slabosti."; }, canPay(100)),
    L_("Odepsat stejně ostře", (s, e) => { P(s).prestige += 6; addRel(s, s.player, e.from, -10); if (["dobyvatel", "rytir"].includes(persOf(s, e.from)) && powerRatio(s, e.from, s.player) > 1 && truceUntil(s, e.from, s.player) <= s.turn && chance(s, 0.3)) { declareWar(s, e.from, s.player, null); return "Odpovědí bylo vyhlášení války."; } return "Dvůr se směje tvým slovům. Soused zuří, ale zůstal doma."; }),
    L_("Nabídnout hraniční soud", (s, e) => { const ok = chance(s, 0.3 + officeVal(s, s.player, "kancler") / 160 + (["zboznik", "kupec", "opatrnik"].includes(persOf(s, e.from)) ? 0.2 : 0)); addRel(s, s.player, e.from, ok ? 10 : -4); return ok ? "Smírčí soud spor urovnal." : "Na soud ani nepřijeli."; }),
  ],
  vycitka: [
    L_("Omluvit se a poslat dar (120 zl)", (s, e) => { paid(s, e, 120); for (const m of s.clans[e.from].pam || []) if (m.v < 0) m.v = r1(m.v * 0.45); addRel(s, s.player, e.from, 10); return "Dar přijali. Křivda pobledla."; }, canPay(120)),
    L_("Vysvětlit své důvody", (s, e) => { const ok = chance(s, 0.25 + st(myLeader(s), "roz") / 170); if (ok) for (const m of s.clans[e.from].pam || []) if (m.v < 0) m.v = r1(m.v * 0.75); addRel(s, s.player, e.from, ok ? 5 : -3); return ok ? "Zčásti ti dali za pravdu." : "Tvá slova je jen rozlítila."; }),
    L_("Vysmát se mu", (s, e) => { deed(s, e.from, "krivda", -8, "vysmál ses jejich listu"); addRel(s, s.player, e.from, -8); P(s).prestige += 4; return "List se četl nahlas u stolu. Oni se to dozvěděli."; }),
  ],
  vdek: [
    L_("Přijmout dar s díky", (s, e) => { const g = Math.min(90, Math.max(0, Math.round(s.clans[e.from].gold * 0.3))); s.clans[e.from].gold -= g; P(s).gold += g; P(s).kone += 5; return `Přivedli pět koní a přivezli ${g} zl.`; }),
    L_("Poprosit místo daru o radu učenců", (s, e) => { P(s).res.pts += 12; addRel(s, s.player, e.from, 3); return "Jejich mistr pobyl u dvora měsíc a učenci si rozšířili obzor."; }),
    L_("Oplatit dar darem (60 zl)", (s, e) => { paid(s, e, 60); deed(s, e.from, "cest", 6, "oplatil jsi dar darem"); addRel(s, s.player, e.from, 12); return "Přátelství obou dvorů se upevnilo."; }, canPay(60)),
  ],
  pujcka: [
    L_("Půjčit 150 zlatých na rok", (s, e) => { paid(s, e, 150); P(s).loans = (P(s).loans || []).concat({ cl: e.from, due: s.turn + 12, back: 185 }); addRel(s, s.player, e.from, 12); return "Dlužní list je zapečetěn."; }, canPay(150)),
    L_("Darovat jen čtyřicet", (s, e) => { paid(s, e, 40); addRel(s, s.player, e.from, 6); return "Poděkovali, i když čekali víc."; }, canPay(40)),
    L_("Odmítnout", (s, e) => { addRel(s, s.player, e.from, -5); return "Budou hledat jinde."; }),
  ],
  spolek: [
    L_((s, e) => `Vyhlásit válku rodu ${s.clans[e.foe].house}`, (s, e) => { const x = declareWar(s, s.player, e.foe, "pomoc"); if (x) return x; deed(s, e.from, "cest", 14, "přišel jsi jim na pomoc"); addRel(s, s.player, e.from, 15); return "Vojska se sbírají na dvou stranách."; }, (s, e) => s.clans[e.foe].alive && !atWar(s, s.player, e.foe)),
    L_("Poslat jen zlato (80 zl)", (s, e) => { paid(s, e, 80); addRel(s, s.player, e.from, 9); return "Zlato najme kopiníky."; }, canPay(80)),
    L_("Zůstat stranou", (s, e) => { addRel(s, s.player, e.from, -4); return "Chápou to, ale nezapomenou."; }),
  ],
  varovani: [
    L_("Poděkovat a posílit hranici (60 zl)", (s, e) => { P(s).gold -= 60; for (const p of clanProvs(s, s.player)) if (p.nb.some(n => s.provs[n].owner === e.foe)) { p.dur = Math.min(durMax(s, p), p.dur + 25); p.train = Math.min(100, p.train + 5); } addRel(s, s.player, e.from, 4); return "Pohraniční hrady opravují hradby a cvičí posádky."; }, canPay(60)),
    L_("Poslat tam poselstvo se smírem", (s, e) => { const ok = chance(s, 0.45); addRel(s, s.player, e.foe, ok ? 12 : -2); return ok ? "Napětí na hranici povolilo." : "Poselstvo čekalo tři dny před branou."; }),
    L_("Neplašit se", () => "Uvidí se."),
  ],
  hon: [
    L_("Přijet (40 zl)", (s, e) => { P(s).gold -= 40; const L = myLeader(s), hurt = chance(s, 0.07); addRel(s, s.player, e.from, 12); P(s).prestige += 4; if (hurt) { L.hp = Math.max(10, L.hp - 12); return "Hon se vydařil, jen pád z koně bude bolet do Vánoc."; } return "Týden v lesích udělal pro sousedství víc než rok poselstev."; }, canPay(40)),
    L_("Poslat za sebe syna nebo pána z rady", (s, e) => { addRel(s, s.player, e.from, 5); return "Zástupce se choval dvorně."; }), L_("Omluvit se", (s, e) => { addRel(s, s.player, e.from, -2); return "Škoda, víno se prý opravdu povedlo."; }),
  ],
  klaster: [
    L_("Přispět osmdesáti zlatými", (s, e) => { paid(s, e, 80); P(s).piety += 6; s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 5); addRel(s, s.player, e.from, 10); deed(s, e.from, "cest", 5, "přispěl jsi na klášter"); return "Na portálu bude i tvůj znak."; }, canPay(80)),
    L_("Přislíbit modlitby", (s, e) => { addRel(s, s.player, e.from, 1); return "Modlitby přijali, zlato by potěšilo víc."; }),
  ],
  uklad: [
    L_("Přistoupit na to", (s, e) => { const F = s.clans[e.foe], g = Math.min(140, Math.round(F.gold * 0.3)); F.gold -= g; P(s).gold += g; if (chance(s, 0.4)) { deed(s, e.foe, "zrada", -20, "dal jsi přepadnout jejich berni"); addRel(s, s.player, e.foe, -25); return `Tvůj díl je ${g} zl. Jeden z lupičů však na mučidlech vyzradil tvé jméno.`; } return `Tvůj díl je ${g} zl. Lupiče nikdy nenašli.`; }),
    L_("Varovat oběť", (s, e) => { deed(s, e.foe, "cest", 12, "varoval jsi je před přepadením"); addRel(s, s.player, e.foe, 14); addRel(s, s.player, e.from, -10); return "Berně jela jinou cestou a poslové přivezli dík."; }),
    L_("List spálit", () => "O ničem nevíš."),
  ],
  chlouba: [
    L_("Vyzvat ho k turnaji", (s, e) => { const ok = chance(s, 0.25 + st(myLeader(s), "uda") / 160); P(s).prestige += ok ? 12 : -4; addRel(s, s.player, e.from, ok ? 6 : -2); return ok ? "Tvůj oštěp ho vysadil ze sedla. Podal ti ruku." : "V kolbišti jsi skončil v prachu."; }),
    L_("Pochválit jeho štěstí", (s, e) => { addRel(s, s.player, e.from, 5); return "Lichotka zabrala."; }), L_("Připomenout mu osud pyšných", (s, e) => { addRel(s, s.player, e.from, -6); P(s).prestige += 4; return "Kněží u tvého dvora přikyvovali."; }),
  ],
};
Object.assign(SPECIAL, {
  _dopis: {
    t: (s, e) => `${LETTERS[e.k].t}: ${s.clans[e.from].house}`,
    txt: (s, e) => { const C = s.clans[e.from], X = PERS[persOf(s, e.from)], L = leaderOf(s, e.from); return `„${X.hi} ${LETTERS[e.k].tx(s, C, e)} ${X.bye}“ Pod listem je pečeť: ${L ? L.n : C.house}`.replace(/\.$/, "") + "."; },
    ch: (s, e) => (s.clans[e.from].alive && (!e.foe || s.clans[e.foe].alive) ? LETTER_CH[e.k].map(c => c.t && typeof c.t === "function" ? Object.assign({}, c, { t: c.t(s, e) }) : c) : [L_("Odložit do truhly", () => "Pisatel už nevládne.")]),
  },
});
// Vzpomínka na pomoc i odmítnutí spojence
{ const c = SPECIAL._callToArms.ch, a = c[0].e, b = c[1].e; c[0].e = (s, e) => { deed(s, e.ally, "cest", 20, "přišel jsi jim na pomoc"); return a(s, e); }; c[1].e = (s, e) => { const r = b(s, e); deed(s, e.ally, "zrada", -20, "nechal jsi je ve válce bez pomoci"); return r; }; }
