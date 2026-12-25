// Vyprávění rodové kroniky: ze stručných zpráv skládá souvislý text po letech.
const ORD = ["první", "druhá", "třetí", "čtvrtá", "pátá", "šestá", "sedmá", "osmá", "devátá", "desátá", "jedenáctá", "dvanáctá"];
const listA = a => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " a " + a[a.length - 1]);
const noTitle = t => t.trim().replace(/\s*\([^()]*\)$/, ""); // odřízne název země za rodem
const varOf = (x, arr) => arr[[...x].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % arr.length];
function parseSaga(t, home) {
  const own = n => home.includes(n.trim()); let m;
  if ((m = t.match(/^(.+) vyhlásili válku rodu (.+?)(?: – (.+))?\.$/))) { const a = noTitle(m[1]), b = noTitle(m[2]), us = own(a); return { k: "war", us, foe: us ? b : a, why: m[3] || "" }; }
  if ((m = t.match(/^(Bitva|Zteč hradu) – (.+?): (.+) \((\d+)→(\d+)\) proti (.+) \((\d+)→(\d+)\)\. Vítězí (.+?)( \(protivník ustoupil\))?\.(?: (.+)\.)?$/))) {
    const us = own(m[3]), fate = (m[11] || "").split(", ").filter(Boolean), f = w => fate.filter(x => x.endsWith(" " + w)).map(x => x.slice(0, -w.length - 1)); return { k: "battle", siege: m[1] !== "Bitva", at: m[2], foe: us ? m[6] : m[3], me: +(us ? m[4] : m[7]), en: +(us ? m[7] : m[4]), win: own(m[9]), dead: f("padl"), cap: f("zajat") }; }
  if ((m = t.match(/^Mír: (.+?) – (.+) získávají: (.+)\.$/))) { const foe = m[1].split(" a ").find(x => !own(x)) || "", what = m[3].split(", ").filter(x => !/ zl$/.test(x)); return { k: "treaty", win: own(m[2]), foe, what, gold: (m[3].match(/(\d+) zl/) || [])[1] }; }
  if ((m = t.match(/^Mír(?: mezi rody|:) (.+?)(?: – bílý mír)?\.$/))) return { k: "peace", foe: m[1].split(" a ").find(x => !own(x)) || m[1] };
  if ((m = t.match(/^Zemřel\(a\) (.+?) \((\d+) let\)(, hlava rodu.*)?\.$/))) return { k: "death", n: m[1], a: +m[2], head: !!m[3] };
  if ((m = t.match(/^Narodil\(a\) se (syn|dcera) (.+)\.$/))) return { k: "birth", n: m[2].replace(/ \(.*/, "") };
  if ((m = t.match(/^Zemský sněm – (.+?): \d+ ze \d+ stavů (pro|proti)\. ?(.*)$/))) return { k: "diet", n: m[1], ok: m[2] === "pro", x: m[3] };
  if (/^Stabilita /.test(t)) return { k: "skip" };
  if (/Dokončeno velké dílo/.test(t)) return { k: "work", t: t.replace(/^Dokončeno velké dílo: (.+) v kraji (.+?) \(.*$/, "Po letech práce bylo dokončeno velké dílo: $1 (kraj $2).") };
  if (/svaté cest|svatou cest/.test(t)) return { k: "holy", t }; if (/vymřel|dědictví|Dědictví/.test(t)) return { k: "heir", t }; if (/korunov|zvolen/.test(t)) return { k: "crown", t }; if (/vzbouř|povstán|zrad/.test(t)) return { k: "revolt", t };
  return { k: "other", t };
}
const SAGA_ART = { crown: "volba", battle: "bitva", work: "stavba", heir: "snem", birth: "rod", holy: "procesi", revolt: "spiknuti", war: "valka", diet: "snem", treaty: "dvur", death: "cirkev" };
function yearProse(y, lines, home) {
  const seen = new Set(), P_ = lines.filter(l => !seen.has(l.t) && seen.add(l.t)).map(l => parseSaga(l.t, home)), of = k => P_.filter(x => x.k === k), out = [], uniq = a => [...new Set(a)], key = String(y);
  for (const x of of("crown")) out.push(x.t); if (of("birth").length) out.push(varOf(key, ["Dvůr slavil křtiny. Dítě dostalo jméno", "V panovnickém rodě přibylo dítě jménem", "Zvony vítaly nový život v rodě. Jméno dítěte:"]) + ` ${listA(of("birth").map(x => x.n))}.`);
  for (const x of of("diet")) out.push(x.ok ? `Zemský sněm přijal návrh „${x.n}“. ${x.x}`.trim() : `Zemský sněm zamítl návrh „${x.n}“.`);
  const w = of("war"), mine = uniq(w.filter(x => x.us && x.why !== "koalice").map(x => x.foe)), co = uniq(w.filter(x => x.why === "koalice").map(x => x.foe)), oth = uniq(w.filter(x => !x.us && x.why !== "koalice").map(x => x.foe));
  if (mine.length) out.push(varOf(key + "w", ["Panovník svolal pány k tažení. Válku vyhlásil rodu", "Trouby svolaly hotovost a začala válka. Protivníkem byl rod", "Mečem se měl rozhodnout spor, v němž proti nám stál rod"]) + ` ${listA(mine)}.`);
  if (co.length > 1) out.push(`${varOf(key, ["Sousedé se báli rostoucí moci a spojili se proti nám.", "Tehdy se proti zemi zvedla celá koalice."])} Do zbraně sáhli: ${listA(co)}.`); else if (co.length) out.push(`Z obavy před naší mocí se proti nám postavil rod ${co[0]}.`);
  if (oth.length) out.push(`Válku nám vyhlásil rod ${listA(oth)}.`);
  const b = of("battle").sort((p, q) => q.me + q.en - p.me - p.en), nf = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  b.slice(0, 2).forEach((x, i) => { const od = x.en > x.me * 1.25, z = key + x.at + i; out.push((x.win ? od ? varOf(z, [`V kraji ${x.at} jsme zvítězili proti přesile: ${nf(x.me)} našich mužů stálo proti ${nf(x.en)}.`, `Málokdo věřil, že bitva v kraji ${x.at} skončí naším vítězstvím. Nepřítel přivedl ${nf(x.en)} mužů, my jen ${nf(x.me)}.`]) : varOf(z, [`Bitva v kraji ${x.at} přinesla vítězství. Pod naším praporem stálo ${nf(x.me)} mužů, nepřátel bylo ${nf(x.en)}.`, `V kraji ${x.at} naše vojsko nepřítele rozprášilo. Poražen odtáhl rod ${x.foe}.`, `Vítězné prapory zavlály v kraji ${x.at}, odkud musel ustoupit rod ${x.foe}.`]) : varOf(z, [`Zlý den přišel v kraji ${x.at}: z ${nf(x.me)} našich mužů se mnozí nevrátili a pole zůstalo nepříteli.`, `V kraji ${x.at} jsme byli poraženi. Vítězem byl rod ${x.foe}.`, `Porážka v kraji ${x.at} zarmoutila celou zemi.`])) + (x.siege ? " Bojovalo se o hradby." : "") + (x.dead.length ? ` Mezi padlými: ${listA(x.dead)}.` : "") + (x.cap.length ? ` V zajetí: ${listA(x.cap)}.` : "")); });
  const rest = uniq(b.slice(2).map(x => x.at)).filter(x => !b.slice(0, 2).some(y_ => y_.at === x)); if (rest.length) out.push(`Meče se zkřížily i jinde (${listA(rest)}).`);
  for (const x of of("treaty")) out.push((x.what.includes("celá země") ? x.win ? `Protivník se podvolil celý. K naší zemi připadlo vše, co držel rod ${x.foe}.` : `Vítězem byl rod ${x.foe} a vzal si celou zemi.` : x.what.length ? x.win ? `Mírová smlouva rozšířila naši zemi (${listA(x.what)}).` : `Mír byl vykoupen draze. Vítězem byl rod ${x.foe} a vzal si, co chtěl (${listA(x.what)}).` : x.win ? "Mír jsme uzavřeli jako vítězové." : `Mír nám nadiktoval rod ${x.foe}.`) + (x.gold && !x.what.length ? ` Odškodné činilo ${x.gold} zlatých.` : ""));
  const tf = of("treaty").map(x => x.foe), pf = uniq(of("peace").map(x => x.foe)).filter(x => !tf.includes(x)); if (pf.length) out.push(varOf(key + "p", ["Zbraně umlkly a pečeti stvrdily mír. Smířené rody:", "Poslové přinesli smír. Do pochev vložily meče rody", "Uzavřen byl mír, k němuž přistoupily rody"]) + ` ${listA(pf)}.`);
  for (const k of ["heir", "revolt", "work", "holy", "other"]) for (const x of of(k)) out.push(x.t);
  const d = of("death"); if (d.length) out.push(varOf(key + "d", ["Dvůr oplakával zemřelé:", "Umíráček zvonil a kněz četl zádušní mši. Zemřeli:", "Do nekrologia přibyl zápis:"]) + ` ${listA(d.map(x => `${x.n} (${x.a} let)`))}.`);
  const art = Object.keys(SAGA_ART).find(k => P_.some(x => x.k === k)); const arts = Object.keys(SAGA_ART).filter(k => P_.some(x => x.k === k)).map(k => k === "battle" && !of("battle")[0].win ? "pozar" : SAGA_ART[k]); return { y, txt: out.join(" "), arts, art: arts[0] || null, big: ["crown", "battle", "work", "heir", "birth", "holy", "revolt"].includes(art) };
}
// Jedna kapitola za každého panovníka: { t, y, id, no, intro, outro, years: [{ y, txt, art }] }
function sagaBook(s) {
  const homes = R => [R.house, P(s).house].filter(Boolean);
  return sagaText(s).map((X, i) => {
    const R = s.saga[i], ys = [...new Set(R.lines.map(l => l.y))].sort((a, b) => a - b), years = []; let prev = R.y - 1, last = null, n = 0;
    const gap = (a, b) => { if (b < a) return; years.push({ y: a === b ? `${a}` : `${a}–${b}`, quiet: 1, txt: a === b ? varOf(String(a), ["Rok uplynul v tichosti. Selo se, sklízelo a kronikář odložil brk.", "O tomto roce kronikář nic zvláštního nezapsal.", "Zemi byl dopřán pokoj a na stránku stačila jediná věta."]) : "Byla to tichá léta. Selo se, sklízelo a kronikář odložil brk." }); };
    for (const y of ys) { const Y = yearProse(y, R.lines.filter(l => l.y === y), homes(R)); if (!Y.txt) continue; gap(prev + 1, y - 1); Y.art = !Y.big && n % 2 ? null : Y.arts.find(x => x !== last && !(x === "valka" && last === "bitva") && !(x === "bitva" && last === "valka")) || null; if (Y.art) last = Y.art; n++; years.push(Y); prev = y; }
    gap(prev + 1, (R.end || s.year) - 1); return Object.assign({}, X, { no: ORD[i] || `${i + 1}.`, years, end: !!R.end });
  });
}
