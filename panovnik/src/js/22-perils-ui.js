// Rozhraní lapků, žoldnéřských rot a úrody.
Object.assign(EVENT_ART, { _lapci: "les", _rota: "valka", _preplaceni: "poklad", _vzpouraroty: "pozar", _neuroda: "neuroda", _hojnost: "uroda" });
const HV = v => (v >= 1.2 ? ["hojnost", "good"] : v >= 1.05 ? ["dobrá", "good"] : v >= 0.9 ? ["průměrná", ""] : v >= 0.75 ? ["slabá", "warn"] : ["neúroda", "bad"]);
function banditPanel(p) {
  if (!p.band) return ""; const mine = p.owner === me(), t = p.bandT === S.turn ? "Tento měsíc už se tu zasahovalo" : p.occ || p.siege ? "O kraj se válčí" : null;
  return `<div class="alert bad"><b>Lapkové</b> ${mine ? `– berou ${Math.round(p.band / 2)} % výnosu kraje.` : "sužují tento kraj."}${mine ? `${meter("Síla tlupy", Math.round(p.band), 100, "#7a1d1d")}<div class="row">${btn(`Trestná výprava (50 zl, šance ${Math.round(bandChance(S, p) * 100)} %)`, "band", [p.id, "vyhnat"], t || (men(p.troops) < 300 ? "Aspoň 300 mužů posádky" : null), "danger")}${btn(`Najmout do služby (${bandHireCost(p)} zl)`, "band", [p.id, "najmout"], t || (P(S).gold < bandHireCost(p) ? "Málo zlata" : null))}${btn("Milost (−8 prestiže)", "band", [p.id, "milost"], t || (P(S).prestige < 8 ? "Málo prestiže" : null))}</div>` : ""}</div>`;
}
const provPanel0_ = provPanel;
provPanel = function (p) {
  const h = p.hv ? `<div class="small">Poslední úroda: <b class="${HV(p.hv)[1]}">${HV(p.hv)[0]}</b> (${Math.round(p.hv * 100)} %)</div>` : "";
  return provPanel0_(p).replace('<div class="kv">', `${banditPanel(p)}${p.owner === me() ? h : ""}<div class="kv">`);
};
const plagueIcons0_ = plagueIcons;
plagueIcons = function (z) {
  const k = Math.max(0.6, z);
  return plagueIcons0_(z) + Object.values(S.provs).filter(p => p.band > 15 && (p.owner === me() || p.nb.some(n => S.provs[n].owner === me()))).map(p => `<g transform="translate(${(MX(p.lon) - 8 * k).toFixed(1)} ${(MY(p.lat) - 8 * k).toFixed(1)}) scale(${k.toFixed(2)})" class="bandit"><title>Lapkové v kraji ${esc(p.n)} (síla ${Math.round(p.band)})</title><circle r="6" fill="#5a1a14" stroke="#e2c27a" stroke-width=".8"/><path d="M-3.4 -3.4 L3.4 3.4 M3.4 -3.4 L-3.4 3.4 M-3.6 1.6 l2 2 M3.6 1.6 l-2 2" stroke="#f3e6c8" stroke-width="1.2" stroke-linecap="round"/></g>`).join("");
};
function companiesCard() {
  const C = P(S), ps = clanProvs(S, me()).filter(p => !p.occ && !p.siege), has = C.comps || []; if (!ps.some(p => p.id === SEL.compP)) SEL.compP = (ps.find(p => p.id === C.capital) || ps[0] || {}).id;
  const own = has.map(c => `<div class="contract acc"><b>${esc(c.n)}</b><div>${fmt(c.men)} mužů · žold ${c.wage} zl měsíčně navíc</div><div class="small muted">smlouva ještě ${Math.max(0, c.left)} měs.</div></div>`).join("");
  const of = (S.compOffers || []).map(o => `<div class="contract"><b>${esc(o.n)}</b><div>${fmt(o.men)} mužů · výcvik ${o.q}</div><div class="small muted">závdavek ${compSign(o)} zl, žold ${compWage(o)} zl měsíčně navíc</div><div class="row">${btn("Najmout na rok", "hirecomp", [o.id], has.length >= 3 ? "Nejvýš tři roty" : C.gold < compSign(o) ? "Málo zlata" : null, "go")}</div></div>`).join("");
  return card("Žoldnéřské roty", `${own ? `<h4>Ve tvých službách</h4><div class="contracts">${own}</div>` : ""}<h4>Hledají pána</h4>${of ? `<div class="row">Nastoupí v kraji ${sel("compP", ps.map(p => [p.id, p.n]), SEL.compP, `data-a="compP" data-x='[]'`)}</div><div class="contracts">${of}</div>` : '<p class="small muted">Teď žádná rota službu nehledá.</p>'}<p class="small muted">Roty nastoupí hned a nevezmou lidi z krajů. Nezaplacená rota se vzbouří, propuštěná bez odměny se může změnit v lapky. Nabídka se mění po půl roce.</p>`, "wide");
}
function harvestCard() {
  const ps = clanProvs(S, me()), hv = ps.filter(p => p.hv).sort((a, b) => a.hv - b.hv), bd = ps.filter(p => p.band).sort((a, b) => b.band - a.band);
  const line = p => `<span class="pill ${HV(p.hv)[1]}">${esc(p.n)} ${Math.round(p.hv * 100)} %</span>`;
  return card("Úroda a bezpečnost", `${hv.length ? `<div class="small">Nejhorší úroda</div>${hv.slice(0, 4).map(line).join("")}<div class="small">Nejlepší úroda</div>${hv.slice(-4).reverse().map(line).join("")}` : '<p class="small muted">O úrodě se rozhodne v srpnu, žně jsou v září.</p>'}
    <div class="small">Lapkové</div>${bd.length ? bd.map(p => btn(`${esc(p.n)} (${Math.round(p.band)})`, "provMap", [p.id], null, "danger")).join(" ") : '<span class="small good">Cesty jsou bezpečné.</span>'}<p class="small muted">Proti neúrodě pomáhají zemské sýpky, proti lapkům silná posádka a udatný purkrabí.</p>`);
}
Object.assign(ACT, { band: (pid, how) => doBandits(S, pid, how), compP: v => { SEL.compP = v; }, hirecomp: id => hireCompany(S, id, SEL.compP), provMap: id => { SEL.prov = id; TAB = "mapa"; } });
