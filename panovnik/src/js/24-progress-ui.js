// Objezd země: plánování v okně Vláda a trasa na mapě.
Object.assign(EVENT_ART, { _zastavka: "procesi", _potkani: "les", _prepad: "les", _navrat: "dvur" });
function tripCard() {
  const C = P(S), T = C.trip, L = leaderOf(S, me());
  if (T) return card("Objezd země", `<div class="plot">${portrait(L, 64)}<div class="dd"><b>${esc(L.n)} je na cestě</b><div class="small">Teď ${esc(S.provs[T.at].n)}, ${T.i < T.stops.length ? `další zastávka ${esc(S.provs[T.stops[T.i]].n)}` : "vrací se do sídla"} za ${T.left} měs.</div><div class="tags">${T.stops.map((x, i) => `<span class="pill ${i < T.i ? "good" : ""}">${i < T.i ? "✔ " : ""}${esc(S.provs[x].n)}</span>`).join("")}</div><div class="row">${btn("Přerušit a vrátit se", "tripStop", [], null, "danger")}</div></div></div><p class="small muted">Dokud je panovník na cestě, nemůže konat své měsíční činy.</p>`, "wide");
  const ps = clanProvs(S, me()).filter(p => !p.occ && !p.siege && p.id !== C.capital).sort((a, b) => a.loy - b.loy); SEL.trip = (SEL.trip || []).filter(x => ps.some(p => p.id === x));
  const m = SEL.trip.length ? tripMonths(S, SEL.trip) : 0, cd = (C.tripCd || 0) - S.turn;
  return card("Objezd země", `<p class="small">Vyber zastávky v pořadí, v jakém je panovník navštíví. V každém kraji může soudit, hodovat s pány, vybrat pohostinství, rozdat almužny nebo dohlédnout na práce.</p>
    <div class="tags trip">${ps.map(p => { const i = SEL.trip.indexOf(p.id); return `<button class="b ${i >= 0 ? "on go" : ""}" data-a="tripAdd" data-x='["${p.id}"]'>${i >= 0 ? `${i + 1}. ` : ""}${esc(p.n)} <small class="${cls(p.loy, 35, 60)}">${Math.round(p.loy)}${p.band ? " ⚔" : ""}</small></button>`; }).join("")}</div>
    <div class="row">${btn("Kde je lid nejméně spokojený", "tripAuto")}${btn("Vymazat", "tripClear")}${btn(SEL.trip.length ? `Vyrazit (${tripCost(S, SEL.trip)} zl, ${m == null ? "?" : m} měs.)` : "Vyrazit", "tripGo", [], cd > 0 ? `Další objezd bude možný za ${cd} měs.` : !SEL.trip.length ? "Vyber zastávky" : m == null ? "Nevede tam cesta vlastní zemí" : null, "go")}</div><p class="small muted">Číslo u kraje je spokojenost lidu, ⚔ značí lapky, kteří mohou dvůr přepadnout. Nejvýš ${TRIP_MAX} zastávek. Na cestě panovník nemůže konat své měsíční činy.</p>`, "wide");
}
const plagueIcons1_ = plagueIcons;
plagueIcons = function (z) {
  const T = P(S).trip, h = plagueIcons1_(z); if (!T) return h; const k = Math.max(0.6, z), pt = id => { const p = S.provs[id]; return `${MX(p.lon).toFixed(1)} ${MY(p.lat).toFixed(1)}`; }, rest = [T.at, ...T.stops.slice(T.i), P(S).capital];
  return h + `<g class="trip" pointer-events="none"><path d="M${rest.map(pt).join(" L")}" fill="none" stroke="#8c2f1f" stroke-width="${(1.8 * k).toFixed(2)}" stroke-dasharray="${(4 * k).toFixed(1)} ${(3 * k).toFixed(1)}" stroke-linecap="round" opacity=".85"/><g transform="translate(${pt(T.at)}) scale(${k.toFixed(2)})"><circle r="7" fill="#8c2f1f" stroke="#e2c27a"/><path d="M-4 3 L-4.6 -2.6 L-1.8 -.2 L0 -4 L1.8 -.2 L4.6 -2.6 L4 3z" fill="#e2c27a"/></g></g>`;
};
Object.assign(ACT, {
  tripAdd: id => { SEL.trip = SEL.trip || []; const i = SEL.trip.indexOf(id); if (i >= 0) SEL.trip.splice(i, 1); else if (SEL.trip.length >= TRIP_MAX) return `Nejvýš ${TRIP_MAX} zastávek.`; else SEL.trip.push(id); },
  tripClear: () => { SEL.trip = []; }, tripStop: () => recallTrip(S), tripGo: () => { const e = startTrip(S, SEL.trip); if (!e) { SEL.trip = []; } return e; },
  tripAuto: () => { const ps = clanProvs(S, me()).filter(p => !p.occ && !p.siege && p.id !== P(S).capital && ownPath(S, P(S).capital, p.id) != null).sort((a, b) => a.loy - b.loy).slice(0, 5).map(p => p.id), out = []; let at = P(S).capital; while (ps.length) { ps.sort((a, b) => ownPath(S, at, a) - ownPath(S, at, b)); at = ps.shift(); out.push(at); } SEL.trip = out; },
});
