// Rozhraní pokladny: dvůr, zvelebení krajů a koupě země (okno Hospodářství).
EXP_N.ztraty = "Ztráty z přeplněné komory";
function courtCard() {
  const lv = courtLv(S, me()), C = P(S), cd = (C.courtCd || 0) - S.turn;
  return card("Panovnický dvůr", `<div class="row">${COURTLV.map((x, i) => btn(`${x.n}<br><small>${x.pct ? Math.round(x.pct * 100) + " % příjmů" : i ? "základ" : "polovina"}</small>`, "court", [i], cd > 0 && i !== lv ? `Změna možná za ${cd} měs.` : null, i === lv ? "on go" : "")).join("")}</div><p class="small">${COURTLV[lv].d}</p><p class="small muted">Změna je možná jednou za rok. Snížení nákladů stojí 15 prestiže za stupeň.</p>`);
}
function hoardCard(inc) {
  const lim = hoardLimit(S, me(), inc), l = hoardLoss(S, me(), inc);
  return card("Komora", `${meter("Zásoba zlata", Math.round(P(S).gold), lim, l ? "#a3332b" : "#b08a2e")}<p class="small ${l ? "warn" : "muted"}">${l ? `Komora je přeplněná, měsíčně z ní mizí asi <b>${fmt(l)}</b> zl.` : "Nad tuto mez začnou úředníci a dvořané zlato rozkrádat."} Ztráty snižuje schopný komorník a podvojné účetnictví.</p>`);
}
function improveCard() {
  const ps = clanProvs(S, me()).sort((a, b) => dev(b) - dev(a)); if (!ps.length) return "";
  if (!ps.some(p => p.id === SEL.impP)) SEL.impP = ps[0].id; const p = S.provs[SEL.impP], c = improveCost(S, me(), p.id), busy = ps.filter(q => q.impB);
  return card("Zvelebení krajů", `<div class="row">Kraj ${sel("impP", ps.map(q => [q.id, `${q.n} (rozvoj ${dev(q)}, zvelebení ${impSum(q)}/${IMP_MAX * Object.keys(IMPROVE).length})${q.impB ? " – pracuje se" : ""}`]), p.id, `data-a="impP" data-x='[]'`)}</div>
    <div class="deeds">${Object.entries(IMPROVE).map(([k, I]) => { const n = (p.imp || {})[k] || 0, e = canImprove(S, me(), p.id, k); return `<div class="deed${e ? " used" : ""}">${scene(I.art, 320, 90)}<div class="dd"><b>${I.n}</b> <span class="small muted">stupeň ${n} ze ${IMP_MAX}</span><div class="small">${I.d}</div><div class="row">${btn(n >= IMP_MAX ? "Hotovo" : `${fmt(c)} zl`, "improve", [p.id, k], e, "go")}</div>${e ? `<div class="small muted">${e}</div>` : ""}</div></div>`; }).join("")}</div>
    <p class="small muted">${busy.length ? "Pracuje se: " + busy.map(q => `${esc(q.n)} (${IMPROVE[q.impB.k].n.toLowerCase()}, ${q.impB.left} měs.)`).join(", ") + ". " : ""}S každým zvelebením další zdraží. Vyšší strop je potřeba ještě využít rozkazy vazalů.</p>`, "wide");
}
function landCard() {
  const all = landOffers(S).map(p => ({ p, e: canBuyLand(S, p.id) })), ok = all.filter(x => !x.e).sort((a, b) => landPrice(S, a.p.id) - landPrice(S, b.p.id)), cd = (S.flags.landCd || 0) - S.turn;
  const why = {}; for (const x of all) if (x.e) why[x.e] = (why[x.e] || 0) + 1;
  return card("Koupě země", (cd > 0 ? `<div class="alert warn">O další koupi lze jednat za ${cd} měs.</div>` : ok.length ? tbl(["Kraj", "Prodává", "#Rozvoj", "#Cena", ""], ok.map(({ p }) => { const c = landPrice(S, p.id); return tr([`<b>${esc(p.n)}</b>`, chip(p.owner), dev(p), c, btn("Koupit", "buyland", [p.id], P(S).gold < c ? "Málo zlata" : null, "go")]); }))
    : `<p class="small">Žádný sousední kraj teď není na prodej.</p><ul class="small muted">${Object.entries(why).map(([w, n]) => `<li>${esc(w)} (${n}×)</li>`).join("")}</ul>`) + `<p class="small muted">Prodávají sousedé se vztahem aspoň 15, kteří nemají plnou komoru. Lepší vztah snižuje cenu, každá další koupě ji zvýší o třetinu. Ostatní rody to nerady vidí.</p>`, "wide");
}
Object.assign(ACT, { court: v => setCourt(S, v), impP: v => { SEL.impP = v; }, improve: (pid, k) => improve(S, me(), pid, k),
  buyland: pid => { if (SEL.landC !== pid) { SEL.landC = pid; return `Opravdu koupit ${S.provs[pid].n} za ${fmt(landPrice(S, pid))} zl? Klikni znovu.`; } SEL.landC = null; return buyLand(S, pid); } });
