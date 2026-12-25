// Rozhraní intrik: okno Intriky, karta soka, hlasování sněmu a nové výjevy.
EXP_N.zvedove = "Síť zvědů";
RAIL.splice(RAIL.findIndex(r => r[0] === "diplo") + 1, 0, ["intriky", "Intriky a sok"]);
ICON.intriky = "M3 9c3-3 13-3 16 0-1 6-5 6-8 3-3 3-7 3-8-3z M7 10h1 M14 10h1 M5 18l12-3";
MINI.snem = { sky: null, d: W => { const c = W / 2; return mHall(W, { wall: "#3b3a5a" }) + mThrone(c, 148, 1.35) + P_.kral(c, 1, { aR: 60, k: 1.12 }) + P_.pan(c - 70, PG.ver, 1, { aR: 60 }) + P_.pan(c - 112, PG.grn, 1) + P_.biskup(c - 156, 1) + P_.mnich(c - 198, 1) + P_.mestan(c + 70, PG.och, -1, { aR: 70, hold: "scroll" }) + P_.mestan(c + 112, PG.az, -1) + P_.sedlak(c + 156, -1, { aR: 45 }) + P_.sedlak(c + 194, -1); } };
MINI.vrah = { sky: null, d: W => { const c = W / 2; return mHall(W, { wall: "#4a1f24" }) + mTable(c, GY, 120, PG.ver) + P_.kral(c - 30, 1, { hold: "cup", aR: 80, k: 1.1 }) + P_.pani(c - 100, 1) + P_.pan(c - 150, PG.och, 1, { aR: 50 }) + mCandle(c + 30, GY - 22, 1.1) + mFig(c + 100, GY, { dir: -1, long: true, col: "#33303f", cloak: "#1f1a24", head: "hood", hood: PG.blk, liripipe: false, hold: "cup", aR: 85, k: 1.08 }) + P_.voj(c + 180, PG.az, -1); } };
SCENE_IN.push("snem", "vrah"); INTRIGUES.vrah.art = "vrah";
Object.assign(EVENT_ART, { _intrika: "spiknuti", _rozpad: "rod", _sok: "dvur", _sokpad: "bitva", _sokutok: "pozar", _snem: "snem" });

function rivalCard() {
  const R = S.rival, T = R && S.clans[R.id];
  if (!T || !T.alive) return card("Úhlavní sok", '<p class="small muted">Zatím nemáš osobního nepřítele. Sokem se stane silný soused, který tě nemá rád.</p>');
  const L = leaderOf(S, R.id), n = clanProvs(S, R.id).length, goal = Math.floor(R.p0 / 2), r = rel(S, me(), R.id);
  return card("Úhlavní sok", `<div class="plot rivalbox">${portrait(L, 78)}<div class="dd"><b>${shield(R.id, 18)} ${esc(L ? L.n : T.house)}</b><div class="small muted">${esc(T.house)} · nepřátelství trvá ${S.turn - R.since} měs.</div>
    ${meter(`Drží krajů (zlomen při ${goal})`, n, R.p0, "#7a1d1d")}<div class="small">Vztah <b class="${cls(r, -20, 30)}">${Math.round(r)}</b> (usmíření nad 35) · muži asi ${fmt(Math.round(clanMen(S, R.id) / 500) * 500)}</div>
    <div class="row">${btn("Intriky proti němu", "intrT", [R.id], null, "go")}${btn("Jednat s ním", "rivDip", [R.id])}</div></div></div><p class="small muted">Sok ti škodí úklady. Častěji je odhalí síť zvědů a schopný zemský sudí.</p>`);
}
function spyCard() {
  const lv = spyLvl(S, me());
  return card("Síť zvědů", `<div class="row">${SPYNET.map((x, i) => btn(`${x.n}<br><small>${x.pay} zl měsíčně</small>`, "spynet", [i], null, i === lv ? "on go" : "")).join("")}</div><p class="small muted">Každý stupeň zvyšuje šanci tvých intrik o 7 %, snižuje riziko prozrazení a chrání před úklady soka.</p>`);
}
function intrigueCards() {
  const T = aliveClans(S).filter(c => c.id !== me()).sort((a, b) => clanPower(S, b.id) - clanPower(S, a.id));
  if (!SEL.intrT || !S.clans[SEL.intrT] || !S.clans[SEL.intrT].alive || SEL.intrT === me()) SEL.intrT = S.rival && S.clans[S.rival.id].alive ? S.rival.id : T[0] && T[0].id; if (!SEL.intrT) return "";
  const to = SEL.intrT, ag = officers(S, me()).filter(c => c.id !== P(S).leader && !c.army && c.acted !== S.turn).sort((a, b) => st(b, "roz") - st(a, "roz")); if (!ag.some(c => c.id === SEL.intrA)) SEL.intrA = ag[0] && ag[0].id;
  const A = chr(S, SEL.intrA), wait = ((P(S).intr || {})[to] || 0) - S.turn;
  return card("Intriky proti cizím rodům", `<div class="row">Cíl ${sel("intrT", T.map(c => [c.id, `${c.house} (${clanProvs(S, c.id).length} krajů)`]), to, `data-a="intrT" data-x='[]'`)} Vede ${ag.length ? sel("intrA", ag.map(c => [c.id, `${c.n} (rozum ${st(c, "roz")})`]), SEL.intrA, `data-a="intrA" data-x='[]'`) : '<b class="bad">všichni už jednají</b>'}</div>
    ${wait > 0 ? `<div class="alert warn">U tohoto rodu jsou ostražití. Další intrika bude možná za ${wait} měs.</div>` : ""}
    <div class="deeds">${Object.entries(INTRIGUES).map(([k, I]) => { const e = (I.ok && I.ok(S, to)) || (wait > 0 ? "Jsou ostražití" : !A ? "Nikdo volný" : P(S).gold < I.cost ? "Málo zlata" : null), ch = Math.round(intrigueChance(S, me(), to, k, A) * 100), ex = Math.round(exposeChance(S, me(), k) * 100);
      return `<div class="deed${e ? " used" : ""}">${scene(I.art, 320, 90)}<div class="dd"><b>${I.n}</b><div class="small">${I.d}</div>${meter("Šance", ch, 100, ch > 50 ? "#4d6b2f" : "#b08a2e")}<div class="small muted">Prozrazení při nezdaru ${ex} %, při úspěchu ${Math.round(ex / 2)} %.</div><div class="row">${btn(`${I.cost} zl`, "intrigue", [k], e, "go")}</div></div></div>`; }).join("")}</div>
    <p class="small muted">Prozrazená intrika zhorší vztah a dá poškozenému záminku k válce na tři roky. Muž, který ji vedl, může skončit v zajetí.</p>`, "wide");
}
function dietCard() { const n = (S.flags.snem == null ? 10 : S.flags.snem - S.turn); return card("Zemský sněm", `<p class="small">Další sněm se sejde ${n > 0 ? `asi za <b>${n}</b> měs.` : "co nevidět."} Stavy mohou povolit berni, zemskou hotovost nebo zemský mír. Rozhoduje jejich nálada:</p>${ESTATE_IDS.map(e => meter(ESTATES[e], Math.round(P(S).estates[e]), 100, "#b08a2e")).join("")}`); }
function tIntriky() { return `<div class="grid">${rivalCard()}${spyCard()}${dietCard()}${intrigueCards()}</div>`; }
Object.assign(ACT, {
  intrT: v => { SEL.intrT = v; }, intrA: v => { SEL.intrA = v; }, spynet: v => setSpyNet(S, v), rivDip: id => { SEL.dip = id; TAB = "diplo"; },
  intrigue: k => doIntrigue(S, SEL.intrT, k, SEL.intrA),
});
const evExtra0_ = evExtra;
evExtra = function (ev) {
  if (ev.id !== "_snem" || !ev.ask) return evExtra0_(ev);
  return `<div class="diet">${ESTATE_IDS.map(e => { const o = Math.round(dietOdds(S, ev, e) * 100), v = ev.votes; return `<div class="${v ? (v[e] ? "yes" : "no") : ""}"><b>${ESTATES[e]}</b>${v ? `<span>${v[e] ? "✔ pro" : "✘ proti"}</span>` : `<span>pro: ${o} %</span><span class="mt"><i style="width:${o}%;background:${o > 50 ? "#4d6b2f" : "#a3452e"}"></i></span>`}${ev.gifts && ev.gifts[e] ? "<small>nakloněni</small>" : ""}</div>`; }).join("")}</div>`;
};
