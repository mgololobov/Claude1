// Průvodce pro začátek, počet událostí a přenos uložené hry.
const GUIDE = [
  ["mapa", "Vítej na trůně", "Kolo je jeden měsíc. Klikni na některý svůj kraj: v panelu vedle mapy uvidíš, jak se mu daří. Kolečkem nebo prsty mapu přiblížíš."],
  ["vlada", "Zvol si cíle", "Nahoře v okně Vláda si vyber až tři cíle vlády. Pod nimi jsou činy panovníka: jeden za měsíc, třeba lov nebo hostina."],
  ["kraj", "Rozdej rozkazy", "Každý vazal smí jednou za měsíc něco udělat. Na začátek stačí rozvoj polí a trhů. Kraj, který nechceš řídit, svěř purkrabímu."],
  ["hosp", "Hlídej pokladnu", "Bilance ukazuje, kolik zlata měsíčně přibude. Nad strop komory se zlato ztrácí, proto ho investuj."],
  ["mesta", "Dej městům směr", "Každé město se může zaměřit, třeba na sukno nebo sůl. Čím víc různých zaměření, tím vyšší výnos."],
  ["dvur", "Poznej svůj dvůr", "Najmi osobní stráž a lékaře. Sleduj náladu manželky a strany u dvora: na nich stojí věrnost vazalů."],
  ["diplo", "Zajisti si hranice", "Nejdřív hledej spojence. Válka bez záminky stojí stabilitu a prestiž a sousedé se proti tobě mohou spojit."],
  ["objevy", "Zadej objev", "Učenci potřebují úkol. Vyber první objev, třeba ze zemědělství."],
  ["mapa", "Ukonči měsíc", "Tlačítkem Konec měsíce nahoře se čas posune. Průvodce najdeš kdykoli v okně Hra, stejně jako zvuky a hudbu. Hodně štěstí."],
];
function guideBox() {
  const g = S && S.guide; if (g == null || g >= GUIDE.length || SEL.title || S.events.length && TAB === "mapa" && !SEL.guideMin) return ""; const [tab, t, x] = GUIDE[g];
  if (SEL.guideMin || TAB !== "mapa" && TAB !== tab) return `<button class="b" data-a="guideGo">Průvodce ${g + 1}/${GUIDE.length}</button>`;
  return `<div class="gh"><b>${t}</b><span class="small">${g + 1}/${GUIDE.length}</span></div><p>${x}</p><div class="row">${TAB !== tab ? btn("Ukázat", "guideGo", [], null, "go") : btn(g + 1 < GUIDE.length ? "Další" : "Hotovo", "guideNext", [], null, "go")}${btn("Schovat", "guideMin")}${btn("Ukončit průvodce", "guideOff")}</div>`;
}
function renderGuide() { let el = $("#guide"); if (!el) { el = document.createElement("div"); el.id = "guide"; document.body.appendChild(el); } const h = guideBox(); el.className = h ? (h.startsWith("<button") ? "min" : "") : "hidden"; el.innerHTML = h; }
const render0_ = render; render = function () { render0_(); renderGuide(); };
const EVR = [[0.5, "klidné (méně událostí)"], [1, "běžné"], [1.6, "bouřlivé (víc událostí)"]];
// ukládání do souboru: na odkazu přes doplněk stránky, jinak běžné stažení
let DL_ = null, DLwait_ = null;
if (typeof window !== "undefined" && window.claude && window.claude.use) DLwait_ = window.claude.use("downloads").then(d => { DL_ = d; }).catch(() => {});
exportSave = function () {
  const data = JSON.stringify(S), filename = `panovnik-${S.year}-${S.month + 1}.json`;
  if (DL_) { DL_.save({ filename, data }).then(() => toast("Hra je uložená v souboru.")).catch(() => { SEL.xfer = "out"; toast("Soubor se neuložil. Můžeš zkopírovat text níže."); render(); }); return; }
  if (DLwait_ || typeof URL.createObjectURL !== "function") { SEL.xfer = "out"; toast("Soubor tu uložit nejde. Zkopíruj si text níže."); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
};
function settingsCard() {
  return card("Zvuk, události a průvodce", `<div class="kv"><span>Zvuky</span><label><input type="checkbox" ${SND.fx ? "checked" : ""} data-a="sndFx" data-x='[]'> tlačítka, bitvy, události</label><span>Hudba</span><label><input type="checkbox" ${SND.mus ? "checked" : ""} data-a="sndMus" data-x='[]'> loutna a bubínek</label><span>Hlasitost</span><input type="range" min="0" max="100" value="${Math.round(SND.vol * 100)}" data-a="sndVol" data-x='[]' aria-label="Hlasitost"><span>Události</span>${sel("evr", EVR, S.opts.ev || 1, `data-a="evRate" data-x='[]'`)}</div><div class="row">${btn("Spustit průvodce", "guideStart")}</div>`)
    + card("Přenos hry textem", `<p class="small muted">Když stahování souboru nejde, přenes hru jako text.</p><div class="row">${btn("Ukázat text hry", "xfer", ["out"])}${btn("Vložit text hry", "xfer", ["in"])}</div>${SEL.xfer ? `<textarea id="xfer" rows="5" ${SEL.xfer === "out" ? "readonly" : 'placeholder="Sem vlož text uložené hry"'} aria-label="Text uložené hry">${SEL.xfer === "out" ? esc(JSON.stringify(S)) : ""}</textarea><div class="row">${SEL.xfer === "out" ? btn("Zkopírovat", "xferCopy") : btn("Načíst tuto hru", "xferLoad", [], null, "go")}${btn("Zavřít", "xfer", [null])}</div>` : ""}`);
}
const tHra0_ = tHra; tHra = function () { return tHra0_().replace('<section class="card wide help">', settingsCard() + '<section class="card wide help">'); };
const title0_ = titleScreen;
titleScreen = function () { const T = SEL.title; return title0_().replace('<span class="sp"></span>' + btn("Začít hru ▶", "titleStart", [], null, "big go"), T ? ` Události ${sel("tEv", EVR, T.ev || 1, `data-a="titleEv" data-x='[]'`)} <label><input type="checkbox" ${T.guide === false ? "" : "checked"} data-a="titleGuide" data-x='[]'> průvodce</label><span class="sp"></span>${btn("Začít hru ▶", "titleStart", [], null, "big go")}` : ""); };
const tStart_ = ACT.titleStart;
Object.assign(ACT, {
  titleEv: v => { SEL.title.ev = +v; }, titleGuide: v => { SEL.title.guide = !!v; }, titleStart: () => { const T = SEL.title; tStart_(); S.opts.ev = T.ev || 1; SEL.guideMin = false; if (T.guide !== false) S.guide = 0; },
  evRate: v => { S.opts.ev = +v; }, guideGo: () => { SEL.guideMin = false; TAB = GUIDE[S.guide][0]; }, guideNext: () => { S.guide++; if (S.guide < GUIDE.length) TAB = GUIDE[S.guide][0]; }, guideMin: () => { SEL.guideMin = !SEL.guideMin; }, guideOff: () => { S.guide = null; }, guideStart: () => { S.guide = 0; SEL.guideMin = false; TAB = "mapa"; },
  xfer: v => { SEL.xfer = v; }, xferCopy: () => { const el = $("#xfer"); el.select(); try { if (navigator.clipboard) navigator.clipboard.writeText(el.value).then(() => toast("Zkopírováno."), () => toast("Vyber text a zkopíruj ho ručně.")); else document.execCommand("copy"); } catch (e) { return "Vyber text a zkopíruj ho ručně."; } },
  xferLoad: () => { try { const x = JSON.parse($("#xfer").value); if (!x.provs || !x.clans || !x.clans[x.player] || x.v !== 2) return "Tohle není uložená hra."; S = x; SEL.xfer = null; SEL.prov = null; TAB = "mapa"; toast("Hra načtena."); } catch (e) { return "Tohle není uložená hra."; } },
  sndFx: v => { SND.fx = v ? 1 : 0; sndSave(); }, sndMus: v => { SND.mus = v ? 1 : 0; sndSave(); music(); }, sndVol: v => { SND.vol = clamp(+v / 100, 0, 1); sndSave(); if (SND.g) SND.g.gain.value = SND.vol; },
});
