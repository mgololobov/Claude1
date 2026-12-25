// Rozhraní zdraví, epidemií a kratochvílí.
Object.assign(EVENT_ART, { _lov: "les", _svatacesta: "procesi", _poutnik: "cirkev", _oslava: "hudba", _ples: "hudba", _onemocnel: "rod", _epidemie: "mor", masopust: "hudba", vanoce: "zima", velikonoce: "trh", bozi_telo: "procesi", vinobrani: "uroda", posviceni: "cirkev", svatba_mestska: "mesto", svatba_vazala: "dvur", svatba_selska: "uroda", konsky_trh: "trh", cech_slavnost: "mesto", lukostrelci: "turnaj", pasije: "procesi", vyroci: "dvur" });
function healthCard() {
  const L = P(S).leader, all = sickPool(S, me()), ill = all.filter(c => c.ill).sort((a, b) => (b.id === L) - (a.id === L) || a.hp - b.hp), weak = all.filter(c => !c.ill && c.hp < 50);
  return card("Zdraví rodu a dvora", `${ill.map(c => `<div class="plot">${portrait(c, 54)}<div class="dd"><b>${esc(c.n)}</b> <span class="pill bad">${ILL[c.ill.k].n}</span>${meter("Zdraví", Math.round(c.hp), 100, c.hp < 40 ? "#a3332b" : "#4d6b2f")}<div class="row">${Object.entries(CURES).map(([k, X]) => btn(`${X.n}${X.cost ? ` ${X.cost} zl` : ""} (${Math.round(cureChance(S, c, k) * 100)} %)`, "cure", [c.id, k], c.ill.t === S.turn ? "Tento měsíc už se léčí" : P(S).gold < X.cost ? "Málo zlata" : null)).join("")}</div></div></div>`).join("") || '<p class="small good">Nikdo není nemocen.</p>'}${weak.length ? `<p class="small">Zesláblí: ${weak.map(c => `${esc(c.n)} (${Math.round(c.hp)})`).join(", ")}</p>` : ""}<p class="small muted">Nemoc každý měsíc ubírá zdraví a zvyšuje riziko smrti. Procento je naděje na uzdravení. Pomáhá dvorní lékař a objev medicíny.</p>`, "wide");
}
const tRod0_ = tRod; tRod = function () { return tRod0_().replace('<div class="grid">', `<div class="grid">${healthCard()}`); };
const provPanel1_ = provPanel;
provPanel = function (p) {
  const h = provPanel1_(p); if (!p.epi) return h; const mine = p.owner === me() && !p.occ;
  return h.replace('<div class="kv">', `<div class="alert bad"><b>${EPI[p.epi.k].n}</b> – ${EPI[p.epi.k].d} (ještě asi ${p.epi.left} měs.)${(p.quar || 0) > S.turn ? " · karanténa" : ""}${mine ? `<div class="row">${btn("Lékaři (80 zl)", "healepi", [p.id], p.epiT === S.turn ? "Už tam jsou" : P(S).gold < 80 ? "Málo zlata" : null)}${(p.quar || 0) > S.turn ? "" : btn("Karanténa (60 zl)", "quar", [p.id], P(S).gold < 60 ? "Málo zlata" : null, "danger")}</div>` : ""}</div><div class="kv">`);
};
const plagueIcons2_ = plagueIcons;
plagueIcons = function (z) { const k = Math.max(0.6, z); return plagueIcons2_(z) + Object.values(S.provs).filter(p => p.epi).map(p => `<g transform="translate(${(MX(p.lon) + 8 * k).toFixed(1)} ${(MY(p.lat) + 8 * k).toFixed(1)}) scale(${k.toFixed(2)})" class="epi"><title>${EPI[p.epi.k].n} v kraji ${esc(p.n)}</title><circle r="5" fill="#6b5a1a" stroke="#f3e6c8" stroke-width=".8"/><path d="M-2.6 0 h5.2 M0 -2.6 v5.2" stroke="#f3e6c8" stroke-width="1.4"/></g>`).join(""); };
Object.assign(ACT, { cure: (id, k) => cure(S, id, k), healepi: id => healEpi(S, id) });
