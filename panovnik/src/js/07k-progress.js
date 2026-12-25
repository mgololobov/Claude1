// Objezd země: panovník cestuje po vlastních krajích, soudí, hoduje a vybírá pohostinství.
const TRIP_MAX = 8;
// cesta vede jen vlastní zemí; vrací počet krajů mezi zastávkami, nebo null
function ownPath(s, a, b) {
  if (a === b) return 0; const seen = new Set([a]); let q = [a], d = 0;
  while (q.length) { d++; const nx = []; for (const x of q) for (const n of s.provs[x].nb) { const p = s.provs[n]; if (seen.has(n) || p.owner !== s.player || p.occ || p.siege) continue; if (n === b) return d; seen.add(n); nx.push(n); } q = nx; }
  return null;
}
const hopTime = d => Math.max(1, Math.ceil(d / 2));
const tripCost = (s, stops) => stops.length * 25 + 40;
// naplánuje délku cesty včetně návratu
function tripMonths(s, stops) { let at = P(s).capital, m = 0; for (const x of stops) { const d = ownPath(s, at, x); if (d == null) return null; m += hopTime(d); at = x; } return m + hopTime(ownPath(s, at, P(s).capital) || 1); }
function startTrip(s, stops) {
  const C = P(s), L = leaderOf(s, s.player); stops = (stops || []).filter(x => s.provs[x]);
  if (C.trip) return "Panovník už je na cestě."; if (C.pil) return "Panovník je na svaté cestě."; if (!L || age(s, L) < 16) return "Panovník je příliš mladý."; if (L.st !== "off" || L.army) return "Panovník teď cestovat nemůže."; if (!C.capital || s.provs[C.capital].siege) return "Sídlo je obléháno.";
  if (!stops.length) return "Vyber aspoň jednu zastávku."; if (stops.length > TRIP_MAX) return `Nejvýš ${TRIP_MAX} zastávek.`; if (new Set(stops).size !== stops.length) return "Každý kraj jen jednou.";
  if ((C.tripCd || 0) > s.turn) return `Dvůr si potřebuje odpočinout, další objezd bude možný za ${C.tripCd - s.turn} měs.`; if (tripMonths(s, stops) == null) return "Do některé zastávky nevede cesta vlastní zemí.";
  const c = tripCost(s, stops); if (!pay(s, s.player, c)) return `Objezd stojí ${c} zl.`;
  L.loc = C.capital; C.trip = { who: L.id, stops: stops.slice(), i: 0, at: C.capital, left: hopTime(ownPath(s, C.capital, stops[0])), log: [] };
  news(s, `${L.n} vyrazil s dvorem na objezd země. Zastávek: ${stops.length}.`, "politika", [s.player]); return null;
}
function endTrip(s, why) { const C = P(s), T = C.trip; if (!T) return; const L = chr(s, T.who); if (L && L.st === "off" && !L.army && L.cl === s.player) L.loc = C.capital; C.trip = null; C.tripCd = s.turn + 6; if (why) log(s, why, "politika", [s.player]); }
function recallTrip(s) { if (!P(s).trip) return "Panovník je doma."; endTrip(s, "Panovník přerušil objezd a vrátil se do sídla."); return null; }
function tripTick(s) {
  const C = P(s), T = C.trip; if (!T) return; const L = chr(s, T.who);
  if (!C.alive || !L || L.id !== C.leader || L.st !== "off" || L.army) { endTrip(s, "Objezd země skončil předčasně."); return; }
  if (--T.left > 0) return;
  if (T.i >= T.stops.length) { C.prestige += 4 * T.log.length; const n = T.log.length; endTrip(s); s.events.push({ id: "_navrat", n }); return; }
  const pid = T.stops[T.i], p = s.provs[pid];
  if (p.owner !== s.player || p.occ || p.siege || ownPath(s, T.at, pid) == null) { log(s, `Do kraje ${p.n} se panovník nedostal, jede dál.`, "politika", [s.player]); }
  else {
    // cestou mohou číhat lapkové
    const risk = 0.03 + (p.band || 0) / 250; T.at = pid; L.loc = pid; L.acted = s.turn;
    if (chance(s, risk)) s.events.push({ id: "_prepad", pid, n: 15 + rint(s, 0, 25) + Math.round((p.band || 0) / 2) });
    else if (chance(s, 0.4)) s.events.push({ id: "_potkani", k: pick(s, Object.keys(MEETS)), pid });
    s.events.push({ id: "_zastavka", pid }); T.log.push(pid);
  }
  T.i++; const nx = T.stops[T.i], d = ownPath(s, T.at, nx || C.capital); T.left = hopTime(d == null ? 2 : d);
}
// co může panovník v kraji udělat; vrací popis
const tripLoy = (p, v) => { p.loy = clamp(p.loy + v, 0, 100); };
const hospitality = (s, p) => Math.round(provGold(s, p) * 3 + 20);
function judgeChance(s) { const L = leaderOf(s, s.player); return clamp(0.4 + (st(L, "roz") + st(L, "spr")) / 350, 0.35, 0.92); }
const STOP = {
  soud: { t: s => `Zasednout k soudu (šance na spravedlivý rozsudek ${Math.round(judgeChance(s) * 100)} %)`, e: (s, p) => { if (chance(s, judgeChance(s))) { tripLoy(p, 12); P(s).prestige += 3; if (p.band) p.band = Math.max(0, p.band - 25); return "Rozsudky byly moudré a lid je chválí. Spokojenost +12."; } tripLoy(p, -4); return "Rozsudek ve sporu o mez rozhněval obě strany. Spokojenost −4."; } },
  hostina: { t: () => "Hodovat s místními pány (−60 zl)", ok: s => P(s).gold >= 60, e: (s, p) => { P(s).gold -= 60; const cs = officers(s, s.player).filter(c => c.loc === p.id && c.id !== P(s).leader); for (const c of cs) { c.loy = Math.min(100, c.loy + 12); remember(s, c, P(s).leader, "pratelstvi", 6, "hostina na objezdu"); } tripLoy(p, 3); return cs.length ? `Věrnost vzrostla o 12: ${cs.map(c => c.n).join(", ")}.` : "Žádný tvůj vazal v kraji nebyl, hodovali jen sousedé. Spokojenost +3."; } },
  pohost: { t: (s, p) => `Vybrat pohostinství (+${hospitality(s, p)} zl, spokojenost −7)`, e: (s, p) => { const g = hospitality(s, p); P(s).gold += g; tripLoy(p, -7); const L = chr(s, p.lord); if (L && L.id !== P(s).leader) L.loy = Math.max(0, L.loy - 4); return `Kraj hostil celý dvůr a zaplatil ${g} zl.`; } },
  mse: { t: () => "Slavit mši a rozdat almužny (−40 zl)", ok: s => P(s).gold >= 40, e: (s, p) => { P(s).gold -= 40; tripLoy(p, 7); s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 2); mod(s, "duchovni", 3, 12, "Mše na objezdu"); return "Spokojenost +7, papež i duchovenstvo jsou potěšeni."; } },
  prohlidka: { t: () => "Prohlédnout pole, dílny a hradby", e: (s, p) => { p.agri = Math.min(agriCap(s, p), p.agri + 3); p.com = Math.min(comCap(s, p), p.com + 3); p.dur = Math.min(durMax(s, p), p.dur + 30); if (p.build) p.build.left = Math.max(1, p.build.left - 2); return `Práce v kraji se rozběhla rychleji${p.build ? " a stavba se zkrátila o dva měsíce" : ""}.`; } },
};
const MEETS = {
  prosebnik: { t: "Prosebnice u cesty", x: "Vdova klečí v blátě a prosí o spravedlnost: místní pán jí vzal pole.", a: ["Vrátit jí pole (spokojenost +6, purkrabí −6 věrnosti)", (s, p) => { tripLoy(p, 6); const L = chr(s, p.lord); if (L && L.id !== P(s).leader) L.loy = Math.max(0, L.loy - 6); return ""; }], b: ["Dát jí měšec a jet dál (−20 zl)", (s, p) => { P(s).gold -= 20; tripLoy(p, 2); return ""; }, 20] },
  kolo: { t: "Zlomené kolo", x: "Vůz s královskou pokladnou zapadl a zlomil kolo. Vesničané přiběhli s klackem i koněm.", a: ["Odměnit je (−30 zl, spokojenost +5)", (s, p) => { P(s).gold -= 30; tripLoy(p, 5); return ""; }, 30], b: ["Poděkovat a spěchat", () => ""] },
  lov: { t: "Lov s místními pány", x: "Purkrabí zve panovníka na lov jelenů. Les je hustý a kopí ostré.", a: ["Přijmout (prestiž +8, malé nebezpečí)", s => { const L = leaderOf(s, s.player); P(s).prestige += 8; if (chance(s, 0.12)) { L.hp = Math.max(10, L.hp - 15); return "Kanec panovníka zranil, naštěstí lehce."; } return "Panovník skolil jelena šestnácteráka."; }], b: ["Odmítnout, čeká práce", (s, p) => { tripLoy(p, 1); return ""; }] },
  remeslnik: { t: "Zručný mistr", x: "Kameník ukazuje panovníkovi krásně tesaný krb a prosí o práci.", a: ["Najmout ho pro kraj (−80 zl, obchod +4)", (s, p) => { P(s).gold -= 80; p.com = Math.min(comCap(s, p), p.com + 4); return ""; }, 80], b: ["Pochválit a jet dál", () => ""] },
  pramen: { t: "Zázračný pramen", x: "U lesní kaple prý voda léčí. Poutníci ustupují a čekají, zda se panovník napije.", a: ["Napít se", s => { const L = leaderOf(s, s.player); if (chance(s, 0.75)) { L.hp = Math.min(100, L.hp + 10); return "Panovník se cítí svěží (zdraví +10)."; } L.hp = Math.max(10, L.hp - 6); return "Voda byla jen studená a kalná (zdraví −6)."; }], b: ["Darovat kapli svíce (−15 zl, papež +1)", s => { P(s).gold -= 15; s.pope.op[s.player] = Math.min(100, (s.pope.op[s.player] || 0) + 1); return ""; }, 15] },
};
