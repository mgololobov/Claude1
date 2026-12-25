// Rozhraní: měsíční přehled, pomocníci, povahy soupeřů, obléhání, cizí zvěd a závěr hry.
EXP_N.pomocnici = "Pomocníci";
Object.assign(EVENT_ART, { _dopis: "dvur", _vydat: "valka", _zvedstopa: "spiknuti", _zvedproof: "spiknuti", _zveddopaden: "spiknuti" });

// ---------- měsíční přehled ----------
const DIG_MODES = { dulezite: "jen když je co řešit", vzdy: "každý měsíc", nikdy: "nikdy" };
const digMode = () => (S.opts && S.opts.dig) || "dulezite";
const digWanted = () => S.digest && !S.digest.seen && !SEL.play && (digMode() === "vzdy" || (digMode() === "dulezite" && (S.digest.hot || S.digest.help.length > 1)));
function digestModal() {
  const D = S.digest, todo = todoList(S), sv = { bad: "bad", warn: "warn", info: "info" };
  const st_ = [["gold", "Zlato"], ["grain", "Obilí"], ["men", "Muži"], ["provs", "Kraje"], ["prestige", "Prestiž"]].map(([k, n]) => { const d = D.b[k] - D.a[k]; return `<div class="dgs"><span>${n}</span><b>${fmt(D.b[k])}</b><i class="${d < 0 ? "bad" : d > 0 ? "good" : "muted"}">${d ? sg(d) : "beze změny"}</i></div>`; }).join("");
  return `<div class="box wide digest"><div class="evbody"><div class="muted small">${MONTHS[D.m]} ${D.y}</div><h2>Měsíční přehled</h2><div class="dgstat">${st_}</div>
    <h4>Čeká na tvé rozhodnutí</h4>${todo.map(t => `<div class="alert ${sv[t.sev]} dgt"><span>${D.nw.includes(t.k) ? "<b>Nové: </b>" : ""}${esc(t.t)}</span>${btn("Řešit", "digGo", t.go)}</div>`).join("") || '<div class="alert good">Nic naléhavého.</div>'}
    <div class="dgcols">${D.mine.length ? `<div><h4>Co se stalo u nás</h4>${D.mine.map(l => `<div class="lg c-${l.c}">${esc(l.t)}</div>`).join("")}</div>` : ""}<div>${D.help.length ? `<h4>Pomocníci zařídili</h4>${D.help.map(h => `<div class="lg">${esc(h)}</div>`).join("")}` : ""}${D.world.length ? `<h4>Zprávy ze světa</h4>${D.world.map(l => `<div class="lg c-${l.c}">${esc(l.t)}</div>`).join("")}` : ""}${D.orders ? `<p class="small muted">Splněné rozkazy: ${D.orders}. Podrobnosti jsou v kronice.</p>` : ""}</div></div>
    <div class="row">${btn("Pokračovat", "digClose", [], null, "ch go")}<label class="small">Ukazovat ${sel("digmode", Object.entries(DIG_MODES), digMode(), `data-a="digMode" data-x='[]'`)}</label></div></div></div>`;
}
const digestCard = () => card("Měsíční přehled", `<div class="row">${btn("Otevřít poslední přehled", "digOpen", [], S.digest ? null : "Nejdřív ukonči měsíc", "go")}<label class="small">Ukazovat ${sel("digmode2", Object.entries(DIG_MODES), digMode(), `data-a="digMode" data-x='[]'`)}</label></div>`);
function helperCard() {
  return card("Pomocníci", `<p class="small muted">Zařídí rutinu na začátku každého měsíce. Nikdy neutratí zlato pod rezervou a vše vypíšou do měsíčního přehledu.</p><div class="helps">${Object.entries(HELPERS).map(([k, H]) => `<label class="help1${helpOn(S, k) ? " on" : ""}"><input type="checkbox" data-a="helper" data-x='["${k}"]' ${helpOn(S, k) ? "checked" : ""}><span><b>${H.n}</b> <span class="small muted">${H.pay} zl měsíčně</span><br><span class="small">${H.d}</span></span></label>`).join("")}</div>
    <div class="row"><label class="small">Rezerva v pokladně <input type="number" min="0" max="5000" step="50" value="${helpReserve(S)}" data-a="helpRes" data-x="[]" style="width:90px"> zl</label><span class="small muted">Plat celkem ${helpPay(S)} zl měsíčně.</span></div>`, "wide");
}
const tPlanH0_ = tPlan; tPlan = function () { return tPlanH0_() + `<div class="grid">${digestCard()}${helperCard()}</div>`; };

// ---------- povahy a paměť ----------
function persCard(cid) {
  const C = S.clans[cid]; if (!C || !C.alive || cid === me()) return ""; const X = PERS[persOf(S, cid)], L = leaderOf(S, cid), v = pamSum(S, cid), M = (C.pam || []).slice().sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), loan = (P(S).loans || []).find(l => l.cl === cid);
  return card("Povaha a paměť", `<div class="crest">${portrait(L, 64)}<div><div class="big">${X.n}</div><div class="small">${X.d}</div></div></div>${meter("Jak na tebe vzpomínají", v + 60, 100, v < 0 ? "var(--bad)" : "var(--good)")}${M.length ? M.map(m => `<div class="lg"><b class="${m.v < 0 ? "bad" : "good"}">${sg(m.v)}</b> ${esc(m.t)} <span class="muted">(${m.y})</span></div>`).join("") : '<p class="small muted">Zatím si o tobě nic zvláštního nepamatují.</p>'}${loan ? `<p class="small">Dluží ti ${loan.back} zl, splatnost za ${Math.max(0, loan.due - S.turn)} měs.</p>` : ""}<p class="small muted">Vzpomínky mění vztah i ochotu jednat. S lety blednou a nový vládce si je bere k srdci méně.</p>`);
}
const tDiploP0_ = tDiplo; tDiplo = function () { const h = tDiploP0_(); return h + `<div class="grid">${persCard(SEL.dip)}</div>`; };

// ---------- obléhání ----------
function siegeBox(p) {
  const S_ = p && p.siege; if (!S_) return ""; const a = S.armies.find(x => x.id === S_.army); if (!a) return ""; const mine = a.cl === me(), own = p.owner === me() && !p.occ; if (!mine && !own) return ""; const left = siegeLeft(p);
  const info = `<div class="small">${S_.months}. měsíc obléhání · zásoby hradu ${left ? `ještě ${left} měs.` : "došly, posádka hladoví"}${S_.breach ? " · <b>hradby jsou proražené</b>" : ""}${mine && S_.mine != null ? ` · podkop se kope ${S_.mine + 1}. měsíc` : ""}${S_.pact ? ` · <b>hrad se vydá za ${S_.pact} měs.</b>` : ""}</div>`;
  const row = (n, d, b) => `<div class="sgact"><div><b>${n}</b><div class="small muted">${d}</div></div>${b}</div>`, pc = x => Math.round(x * 100);
  if (mine) { const w = S_.actT === S.turn ? "Tento měsíc už se jednalo" : S_.pact ? "Platí dohoda o vydání" : null; return `<div class="sgbox"><h4>Obléhání: ${esc(p.n)}</h4>${info}${Object.entries(SIEGE_ACT).map(([k, X]) => row(X.n, X.d, btn(k === "vyjednat" || k === "zrada" ? `Šance ${pc(siegeChance(S, a, p, k))} %${X.cost ? `, ${X.cost} zl` : ""}` : X.cost ? `${X.cost} zl` : "Rozkázat", "siegeAct", [a.id, k], w || (k === "podkop" && (S_.breach || S_.mine != null) ? "Už se stalo" : k === "podkop" && p.ter === "p" ? "Podmáčená půda" : P(S).gold < X.cost ? "Málo zlata" : null)))).join("")}</div>`; }
  const w = S_.defT === S.turn ? "Tento měsíc už posádka jednala" : null; return `<div class="sgbox"><h4>Obrana hradu: ${esc(p.n)}</h4>${info}${Object.entries(SIEGE_DEF).map(([k, X]) => row(X.n, X.d, btn(k === "vypad" ? `Šance ${pc(siegeChance(S, a, p, k))} %` : k === "vydat" ? "Vydat" : "Rozkázat", "siegeDef", [p.id, k], k === "vydat" ? null : w, k === "vydat" ? "danger" : ""))).join("")}</div>`;
}
const provPanelS0_ = provPanel; provPanel = function (p) { return provPanelS0_(p) + siegeBox(p); };
const armyPanelS0_ = armyPanel; armyPanel = function (a) { const p = S.provs[a.loc]; return armyPanelS0_(a) + (p.siege && p.siege.army === a.id ? siegeBox(p) : ""); };

// ---------- cizí zvěd ----------
function moleCard() {
  const M = S.mole, dv = S.dvoj ? `<div class="alert good">Dvojitý zvěd píše rodu ${esc(S.clans[S.dvoj.cl].house)}, co chceš ty (ještě ${S.dvoj.to - S.turn} měs.).</div>` : "";
  if (!M || !M.known) return card("Cizí zvěd u dvora", `${dv}<p class="small muted">Nic nenasvědčuje tomu, že by od dvora unikala tajemství. Zvěda sem nejspíš pošle sok nebo rod, který tě nemá rád.</p>`);
  const left = moleLeft(S), w = M.actT === S.turn ? "Tento měsíc už se pátralo" : null;
  return card("Cizí zvěd u dvora", `${dv}<div class="alert bad">Někdo z těchto mužů píše cizímu pánovi. Dokud ho neodhalíš, mizí zlato i tajemství. Zbývá podezřelých: ${left.length}.</div>
    <div class="row">${btn("Vyslechnout služebnictvo (40 zl)", "moleSearch", [], w || (P(S).gold < 40 ? "Málo zlata" : null), "go")}<span class="small muted">Naděje na stopu ${Math.round(searchChance(S) * 100)} %. Pomáhá síť zvědů a zemský sudí.</span></div>
    ${M.clues.length ? `<h4>Stopy</h4>${M.clues.map(c => `<div class="lg">${esc(c.t)}</div>`).join("")}` : ""}
    <div class="sus">${M.sus.map(id => { const c = chr(S, id); if (!c) return ""; const ok = left.includes(id); return `<div class="sus1${ok ? "" : " out"}${M.proof === id ? " proof" : ""}">${portrait(c, 62)}<div class="small"><b>${esc(c.n)}</b><br>${age(S, c)} let · hodnost ${esc(RANKS[c.rank].n)}<br>rozum ${st(c, "roz")} · udatnost ${st(c, "uda")} · správa ${st(c, "spr")}<br>věrnost ${Math.round(c.loy)} · ${c.loc === P(S).capital ? "sídlo" : esc(S.provs[c.loc] ? S.provs[c.loc].n : "na cestě")}${M.test === id ? "<br><b>čeká se na falešnou zprávu</b>" : ""}${M.proof === id ? '<br><b class="bad">usvědčen</b>' : !ok ? "<br>vyloučen" : ""}</div>${ok || M.proof === id ? `<div class="row">${btn("Falešná zpráva (60 zl)", "moleTest", [id], w || (M.test ? "Jedna už běží" : P(S).gold < 60 ? "Málo zlata" : null))}${btn("Obvinit", "moleAccuse", [id], null, "danger")}</div>` : ""}</div>`; }).join("")}</div>
    <p class="small muted">Stopy porovnej s vlastnostmi podezřelých. Falešná zpráva dá za měsíc jistotu o jednom muži. Křivé obvinění zlomí věrnost nevinného a pohorší celý dvůr.</p>`, "wide");
}
const tIntrikyM0_ = tIntriky; tIntriky = function () { return tIntrikyM0_().replace('<div class="grid">', `<div class="grid">${S.mole && S.mole.known ? moleCard() : ""}`) + (S.mole && S.mole.known ? "" : `<div class="grid">${moleCard()}</div>`); };

// ---------- závěr hry ----------
function epilogueModal(preview) {
  const E_ = epilogue(S), mx = Math.max(...E_.parts.map(p => p[1]), 1), L = E_.best && chr(S, E_.best.id);
  return `<div class="box wide epi">${scene(E_.alive ? "rod" : "pozar", 900, 190)}<div class="evbody"><div class="epihead">${shield(me(), 64)}<div><div class="muted small">${preview ? "Kdyby kronikář zavřel knihu dnes" : E_.alive ? "Závěr kroniky" : "Konec rodu"} · ${dateStr(S)}</div><h2>${esc(E_.title)}</h2><div class="big">${E_.rank}, ${fmt(E_.score)} bodů</div></div>${L ? portrait(L, 78) : ""}</div>
    ${!preview && S.over ? `<p><b>${esc(S.over.txt)}</b></p>` : ""}<p>${E_.txt.map(esc).join(" ")} ${E_.rankTxt}</p>
    <div class="dgcols"><div><h4>Za co jsou body</h4>${E_.parts.map(([n, v]) => meter(n, v, mx, "#b08a2e").replace(` / ${mx}`, "")).join("")}${E_.next ? `<p class="small muted">Další stupeň: ${E_.next[1]} od ${fmt(E_.next[0])} bodů.</p>` : ""}</div>
    <div>${E_.fate ? `<h4>Jak to bylo doopravdy</h4><p>${esc(E_.fate)}</p>` : ""}<h4>Mocnosti na konci</h4>${E_.now.map(x => `<div class="lg">${chip(x.id)} <b>${x.n}</b> ${x.n === 1 ? "kraj" : x.n < 5 ? "kraje" : "krajů"}</div>`).join("")}</div></div>
    <div class="row">${preview || (S.over && S.over.cont) ? btn(preview ? "Zavřít" : "Hrát dál", "epiClose", [], null, "ch go") : btn("Zavřít", "epiClose", [], null, "ch go")}</div></div></div>`;
}
const tKronikaE0_ = tKronika; tKronika = function () { return `<div class="row">${btn("Zhodnotit vládu rodu", "epiOpen", [], null, "go")}<span class="small muted">Přízvisko, body a srovnání se skutečnou historií.</span></div>` + tKronikaE0_(); };

// ---------- pořadí oken ----------
const renderModalD0_ = renderModal;
renderModal = function () {
  const m = $("#modal"), show = h => { m.innerHTML = h; m.classList.remove("hidden"); };
  if (!S.events.length && S.over && !S.overSeen) return show(epilogueModal(false));
  if (!S.events.length && SEL.epi) return show(epilogueModal(true));
  if (!S.events.length && (SEL.dig || digWanted()) && S.digest && !(S.over && !S.over.cont)) return show(digestModal());
  renderModalD0_();
};
const end0_ = ACT.end;
Object.assign(ACT, {
  end: () => { SEL.dig = false; SEL.epi = false; const e = end0_(); if (!e && SEL.play && S.digest && S.digest.hot && digMode() !== "nikdy") SEL.play = false; return e; },
  digClose: () => { if (S.digest) S.digest.seen = 1; SEL.dig = false; }, digOpen: () => { SEL.dig = true; }, digMode: v => { S.opts.dig = v; },
  digGo: (tab, x) => { if (S.digest) S.digest.seen = 1; SEL.dig = false; TAB = tab; if (x && S.provs[x]) { SEL.prov = x; SEL.armySel = null; } if (x && S.clans[x]) SEL.dip = x; },
  helper: (k, on) => setHelper(S, k, on), helpRes: v => setHelpReserve(S, v),
  siegeAct: (id, k) => siegeAct(S, id, k), siegeDef: (id, k) => siegeDef(S, id, k),
  moleSearch: () => moleSearch(S), moleTest: id => moleTest(S, id), moleAccuse: id => { if (S.mole && S.mole.proof !== id && SEL.moleC !== id) { SEL.moleC = id; return "Opravdu ho obvinit? Klikni znovu."; } SEL.moleC = null; return moleAccuse(S, id); },
  epiOpen: () => { SEL.epi = true; }, epiClose: () => { SEL.epi = false; if (S.over) S.overSeen = true; },
});
