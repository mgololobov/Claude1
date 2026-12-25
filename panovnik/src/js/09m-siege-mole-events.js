// Události obléhání a cizího zvěda.
Object.assign(SPECIAL, {
  _vydat: { t: "Nabídka obléhatelů", txt: (s, e) => { const p = s.provs[e.pid]; return `Pod hradby v kraji ${p.n} přijel herold: ${s.clans[e.by].house} nabízejí posádce volný odchod se zbraněmi, když hrad vydá. Zásoby docházejí.`; },
    ch: (s, e) => (s.provs[e.pid].siege && s.provs[e.pid].owner === s.player ? [{ t: "Vydat hrad, posádka odejde do sídla", e: (s, e) => siegeDef(s, e.pid, "vydat") || "Praporec byl stažen, muži jsou zachráněni." }, { t: "Držet hrad do posledního muže", e: (s, e) => { const p = s.provs[e.pid]; p.train = Math.min(100, p.train + 6); P(s).prestige += 4; return "Posádka odpověděla kamením z hradeb."; } }] : [{ t: "Obléhání už skončilo", e: () => "" }]) },
  _zvedstopa: { t: "Někdo vynáší tajemství", txt: s => `Cizí kupec zná obsah listu, který četla jen tvá rada. U dvora je zvěd. Podezřelých je ${s.mole ? s.mole.sus.length : "několik"}. Pátrat po něm můžeš v okně Intriky a sok.`,
    ch: [{ t: "Zahájit pátrání (40 zl)", ok: s => P(s).gold >= 40 && !!s.mole, e: s => moleSearch(s) || "Výslechy začaly." }, { t: "Zatím jen dávat pozor", e: () => "Dvůr o ničem neví." }] },
  _zvedproof: { t: "Past sklapla", txt: (s, e) => `Falešná zpráva, kterou znal jen ${chr(s, e.cid).n}, se objevila u cizího dvora. Máš svého muže.`, ch: [{ t: "Zatknout ho", ok: s => !!s.mole, e: (s, e) => { s.events.push({ id: "_zveddopaden", cid: e.cid, by: s.mole.cl }); return "Stráž čeká za dveřmi."; } }, { t: "Nechat ho zatím být", e: () => "Víš, komu nevěřit." }] },
  _zveddopaden: { t: "Zvěd dopaden", txt: (s, e) => `${chr(s, e.cid).n} se přiznal. Zlato mu platil rod ${s.clans[e.by].house}. Co s ním?`,
    ch: (s, e) => [
      { t: "Popravit pro výstrahu", e: (s, e) => { const c = chr(s, e.cid); c.st = "dead"; c.died = dateStr(s); P(s).prestige += 8; addRel(s, s.player, e.by, -15); for (const o of officers(s, s.player)) if (o.loy < 50) o.loy += 4; assignLords(s, s.player); endMole(s); return "Hlava na bráně mluví za všechno."; } },
      { t: "Vydat ho jeho pánům za 200 zl", ok: (s, e) => s.clans[e.by].alive && s.clans[e.by].gold >= 200, e: (s, e) => { const c = chr(s, e.cid); s.clans[e.by].gold -= 200; P(s).gold += 200; c.cl = e.by; c.loc = s.clans[e.by].capital; assignLords(s, s.player); endMole(s); return "Zaplatili mlčky a rychle."; } },
      { t: "Obrátit ho: ať píše, co chceš ty", e: (s, e) => { s.dvoj = { cl: e.by, to: s.turn + 24 }; chr(s, e.cid).loy = 45; endMole(s); return "Dva roky budou číst jen to, co jim nadiktuješ. Intriky proti nim jsou o 20 % snazší."; } }] },
});
