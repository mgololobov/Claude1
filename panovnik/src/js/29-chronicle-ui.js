// Rodová kronika jako iluminovaná kniha s dvojstranami.
const PAGE_LEN = 1050;
function bookPages(ch) {
  const pages = [], first = `<div class="bk-title"><div class="bk-kap">Kapitola ${ch.no}</div><h3>${esc(ch.t)}</h3><div class="bk-yrs">${ch.y}</div>${chr(S, ch.id) ? `<div class="bk-por">${portrait(chr(S, ch.id), 112)}${shield(me(), 44)}</div>` : ""}</div><p class="bk-init">${esc(ch.intro)}</p>`;
  let cur = first, len = 780; const put = (h, l) => { if (len + l > PAGE_LEN && len > 0) { pages.push(cur); cur = ""; len = 0; } cur += h; len += l; };
  for (const Y of ch.years) put(`<section class="bk-year${Y.quiet ? " quiet" : ""}"><h4>Léta Páně ${Y.y}</h4>${Y.art ? `<figure>${scene(Y.art, 460, 120)}</figure>` : ""}<p>${esc(Y.txt)}</p></section>`, Y.txt.length + 90 + (Y.art ? 330 : 0));
  put(`<div class="bk-end"><span>❦</span><p>${esc(ch.outro)}</p>${ch.end ? "" : '<p class="small">Další listy ještě čekají na inkoust.</p>'}</div>`, ch.outro.length + 120); pages.push(cur); return pages;
}
sagaCard = function () {
  const B = sagaBook(S); if (!B.length) return ""; const i = SEL.saga != null && B[SEL.saga] ? SEL.saga : B.length - 1, pg = bookPages(B[i]), mx = Math.ceil(pg.length / 2) - 1, sp = clamp(SEL.sagaP || 0, 0, mx), lf = sp * 2, roman = n => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce(([t, r], [v, c]) => { while (r >= v) { t += c; r -= v; } return [t, r]; }, ["", n])[0];
  const nav = `<div class="row bk-nav">${btn("◀ Předchozí list", "sagaPg", [sp - 1], sp ? null : "Začátek kapitoly")}<span class="sp"></span><span class="small muted">dvojstrana ${sp + 1} z ${mx + 1}</span><span class="sp"></span>${btn("Další list ▶", "sagaPg", [sp + 1], sp < mx ? null : "Konec kapitoly")}</div>`;
  return `<section class="wide saga book"><div class="bk-tabs">${B.map((x, j) => `<button class="b${j === i ? " on" : ""}" data-a="saga" data-x="[${j}]">${esc(x.t)} <span class="small">${x.y}</span></button>`).join("")}</div>
    <div class="bk-spread">${[pg[lf], pg[lf + 1]].map((h, j) => `<article class="bk-page ${j ? "r" : "l"}${h ? "" : " blank"}">${h || '<div class="bk-end"><span>❧</span></div>'}<div class="bk-fol">${roman(lf + j + 1)}</div></article>`).join("")}</div>${nav}</section>`;
};
tKronika = function () { return `<div class="grid">${sagaCard()}<div class="wide row">${btn(SEL.logOpen ? "Skrýt úplný záznam zpráv" : "Zobrazit úplný záznam zpráv", "logOpen")}</div>${SEL.logOpen ? tKronika0_() : ""}</div>`; };
Object.assign(ACT, { saga: i => { SEL.saga = i; SEL.sagaP = 0; }, sagaPg: n => { SEL.sagaP = n; }, logOpen: () => { SEL.logOpen = !SEL.logOpen; } });
