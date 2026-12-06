# Fighting Wings – stůl: jak program získat a používat

Program je **jeden soubor `index.html`** (asi 170 kB). Nepotřebuje instalaci, internet ani účet. Funguje v běžném prohlížeči (Chrome, Edge, Firefox, Safari).

## 1. Stažení

**Varianta A – celý balíček jako ZIP (nejjednodušší):**
1. Otevřete https://github.com/mgololobov/Claude1/archive/refs/heads/claude/blissful-wright-yg70l9.zip
2. Rozbalte ZIP. Program je ve složce `Claude1-…/fighting-wings/index.html`.
3. Soubor `index.html` zkopírujte do vlastní složky, třeba `Dokumenty/FightingWings/`.

**Varianta B – jen jeden soubor:**
1. Otevřete https://github.com/mgololobov/Claude1/blob/claude/blissful-wright-yg70l9/fighting-wings/index.html
2. Vpravo nahoře klikněte na ikonu **Download raw file** (šipka dolů). Uloží se `index.html`.

Po sloučení pull requestu #3 se větev změní. Pak hledejte soubor `fighting-wings/index.html` ve výchozí větvi repozitáře.

## 2. Spuštění na počítači
1. Dvakrát klikněte na `index.html`, otevře se v prohlížeči.
2. Hra se **sama ukládá v prohlížeči** (po každých 3 sekundách a při zavření stránky).
3. Data patří dvojici *prohlížeč + umístění souboru*. Když soubor přesunete do jiné složky nebo ho otevřete v jiném prohlížeči, uvidíte prázdný program. Používejte pořád stejnou složku a stejný prohlížeč a nemažte v něm data stránek.

## 3. První použití
1. **Letadla** (Data → Letadla): tlačítko *Import* a vyberte soubor s kartami (`letadla-osobni.json`, který jsem vám poslal). Karty a PDF v repozitáři nejsou.
2. **Tabulky** (Data → Tabulky): vložte tabulky z knihy jako JSON. Stav kontroly je pod každým polem. Doporučuji nejdřív `baseLH` a `odds` (kalkulačky boje), potom `turn`, `fvt`, `accdec`, `alt` a ostatní.
3. **Scénář** (Data → Scénář): vyberte „příklad“, nebo vložte vlastní a klikněte na *Načíst*.
4. Hrajte: karta *Letoun* (pohyb), *Souboj*, *Zem*, *Bomby*, *Lodě* a další. Přehled je v záložce *Nápověda*.
5. Pravidla (PDF) nahrajete tlačítkem *Nahrát* v horní liště a otevřete *Otevřít*. PDF zůstává jen ve vašem prohlížeči.

## 4. Zálohování (důležité)
Prohlížeč může data smazat (vyčištění historie, nový počítač). Proto po každé hře:
- **☰ Soubor → Uložit hru** (horní lišta; v menu je i Načíst, Tisk žetonů, PDF pravidel a Nová hra): stáhne celou hru (letadla, tabulky, scénáře v knihovně, stav stolu).
- **Karty letadel**: Data → Letadla → *Export JSON*.
- **Tabulky**: Data → Tabulky → *Export tabulek*.
Soubory si uložte na jiné místo než složku s programem (cloud, USB disk). Obnovení: *Načíst* (hra), *Import* (karty), *Import tabulek*.

## 5. Přenos na jiné zařízení nebo aktualizace programu
- Nový počítač: zkopírujte `index.html`, otevřete ho, pak *Načíst* uloženou hru.
- Aktualizace programu: **nejdřív ☰ Soubor → Uložit hru**, pak nahraďte `index.html` novou verzí a načtěte uloženou hru.

## Žetony a stohy na mapě
Objekty na mapě jsou žetony: letadla čtvercové s kurzem, pozemní cíle a AAA čtvercové s obrannou silou a kapacitou, lodě podlouhlé. Když je víc žetonů ve stejném bodě, vytvoří **stoh** s počitadlem. Klepnutím (kliknutím) na stoh se **rozbalí nabídka** všech žetonů s tlačítky *Vybrat* a *Karta ▸*. Vybraný žeton můžete ze stohu odtáhnout. Úchytem **⠿** vlevo v řádku nabídky můžete žeton přetáhnout na mapu přímo z nabídky (pustíte-li ho mimo mapu, nic se nestane). Samostatný žeton klepnutím vyberete a tažením přesunete. Další žetony jsou **značky** (kouř, požár, formace, loďstvo, letiště, hranice, počasí) v záložce *Prostředí → Značky*; dají se napsat i do scénáře řádkem `značka Název = hex, typ, poznámka`.

## 6. iPad a dotykové ovládání
Program má ovládání pro dotyk: mapu posouváte jedním prstem na prázdném místě, **přibližujete a oddalujete dvěma prsty** (nebo tlačítky ＋ − ⌂ vpravo nahoře) a žeton **přetáhnete prstem**. Pouhé klepnutí na žeton ho jen vybere a nepřesune. Při tažení vidíte přerušovaný kroužek v cílovém bodě. Pod mapou jsou **rychlá tlačítka** (zatočit vlevo/vpravo, vpřed, výš, níž, zpět), takže nepotřebujete klávesnici. Tlačítka a pole jsou na dotykových zařízeních větší.

Co jsem ověřil: dotyk v prohlížeči Chrome s emulovaným iPadem (klepání, tažení žetonu, klepnutí bez posunu, přibližování dvěma prsty, posun, tlačítka). **Na skutečném iPadu v Safari to zkoušené není.** Počítejte s drobnostmi (např. Safari může po tažení krátce ignorovat další klepnutí).

Jak program na iPadu spustit:
- Soubor z aplikace Soubory se často otevře jen jako náhled bez skriptů. Použijte aplikaci, která HTML spustí (např. Documents od Readdle se svým prohlížečem, nebo editor Koder či Textastic s náhledem).
- Spolehlivější je zveřejnit program jako stránku (GitHub Pages) a otevřít ji v Safari, pak „Sdílet → Přidat na plochu“. Pozor: repozitář je veřejný, takže by byl program na adrese dostupný komukoli. Karty letadel ani PDF v repozitáři nejsou, takže by zveřejněn byl jen program.
- Hra se ukládá v prohlížeči daného zařízení. Zálohu (☰ Soubor → Uložit hru) si ukládejte mimo něj.

## 7. Když něco nefunguje
| Problém | Řešení |
|---|---|
| Po otevření je prázdná stránka | Otevřete v jiném prohlížeči, zkontrolujte, že jde o soubor `index.html`, ne o stažený text. |
| Zmizela letadla a tabulky | Otevřeli jste jiný soubor nebo prohlížeč. Načtěte zálohu (*Načíst*, *Import*). |
| Kalkulačka píše „chybí tabulka“ | Vložte `baseLH` a `odds`; zkontrolujte, že pod polem je „JSON je v pořádku“. |
| Červená hláška dole | Program pravidlo nepovolil (např. Snap Roll nad limit). Text hlášky říká proč. |
| Nejde tisk žetonů | Použijte ☰ Soubor → *Tisk žetonů* a v prohlížeči zapněte „Tisknout pozadí“. |

## Ukazatel náklonu a letové polohy
V přehledu vybraného letounu (vlevo nahoře na mapě) jsou dva grafické ukazatele: **náklon** při pohledu zezadu (LV, RB, IR, IV, IL, LB – kýlovka dole znamená let na zádech) a **letová poloha** při pohledu z boku (1–12, natočení jako na kruhu FATT, příď vpravo = vodorovný let). Při pádu nebo vývrtce se zobrazí červené upozornění. U každého žetonu na mapě jsou i malé ikonky: vlevo nahoře letová poloha (pohled z boku), vpravo nahoře náklon (pohled zezadu). Červený okraj = převrácená poloha (5–9) nebo let na zádech (IR, IV, IL), tmavě červené pozadí = pád nebo vývrtka.

## Vzhled a ovládání (nové prostředí)

- **Záložky s ikonami** (Mise, Stůl, Boj, Moře, Prostředí, Data) a pod nimi podzáložky; na mobilu se dají posouvat do stran.
- **Stavový pruh letounu** nahoře na kartě Letoun: výška, rychlost (červeně pod minimem), kurz, zbývající FP, náklon a letová poloha, plus štítky (pád, vývrtka, poškození, stav pilota).
- **Údaje a nastavení letounu** jsou ve sbalitelné kartě (ve výchozím stavu zavřené); rozbalení se pamatuje.
- **Úvodní obrazovka** bez vybrané jednotky nabízí tlačítka pro rychlý start.
- Barevné téma, zaoblené karty a přechodová tlačítka jsou jen vzhled – pravidla ani výpočty se nezměnily.

## Umístění letounu na mapu

Tlačítko **+ Letoun na stůl** otevře dialog: letoun z knihovny, **hex** (řádek+sloupec jako ve scénáři, např. 3230, nebo souřadnice a/b), **směr**, **výška** v ft, rychlost a strana. Enter potvrdí, Esc zruší. Číslo hexu aktuálního letounu ukazuje stavový pruh pod kurzem (na hraně hexu „hrana hexu“).

## Čísla hexů na mapě

Tlačítko **#** v ovládání mapy (pod domečkem ⌂) zapne a vypne čísla hexů. Číslo je řádek+sloupec ve stejném zápisu jako ve scénáři a v dialogu pro umístění letounu (např. 1505). Čísla se kreslí jen při dostatečném přiblížení a jen pro viditelnou část mapy; volba se pamatuje v prohlížeči.

## Přístroje (karta Letoun)
Rozbalovací karta **Přístroje** nahoře v kartě Letoun je přístrojová deska s osmi kulatými budíky:
- **Rychloměr** – ručička = počáteční rychlost kola (světle modrá stínová = rychlost nyní); červený oblouk = pod upraveným minimem (pád), zelený = použitelné rychlosti, oranžový = nad max. dosažitelnou rychlostí; tečky na okraji = minima stupňů TT, HT, BT, ET (zelená = dostupný).
- **Umělý horizont** – náklon (LV, RB, LB, IR, IV, IL; pohled zezadu) a sklon podle letové polohy 1–12 (vodorovný 0°, mírný 30°, strmý 60°, svislý 90°); pod ním slovní popis, vývrtka a pád červeně.
- **Výškoměr** – oblouk 8 pásem (aktuální modře), červená ryska dostupu podle zatížení, digitální výška a změna výšky v tomto kole.
- **Kurz** – otočná růžice, nahoře směr letu; modrý oblouk = otočení v tomto kole od počátečního kurzu.
- **Letové body** – prstenec s dílkem za každý celý FP (oranžová = vynaložený, červená = překročeno, čárkovaný kruh = přenášená ½ FP), uprostřed zbývající FP; pod ním HFP a VFP.
- **Stupeň zatáčky** – výseče EZ, TT, HT, BT, ET s minimy (barevná = při počáteční rychlosti dostupný, šedá = nedostupný); ručička = nejvyšší stupeň použitý v kole.
- **Accel / decel** – nula nahoře, dílek = 5 bodů = 0,5 rychlosti; uprostřed čistý výsledek, dole výsledná rychlost a přenos.
- **Poškození** – zásahy vůči oběma faktorům poškození (oranžová = těžké poškození, červená = zničení) a štítky kritických účinků.

## Výuka
Tlačítko **🎓 Výuka** v horní liště otevře seznam 13 interaktivních lekcí podle pravidel: 1. základy (mapa, výška, FP, vzdálenosti, stohy), 2. průběh kola, 3. náklon a zatáčky, 4. výška a přechody, 5. rychlost (accel/decel), 6. pád, vývrtka a přetížení, 7. palba vzduch‑vzduch, 8. přístroje a ukazatele, 9. skluzy, smyky a akrobacie, 10. sezení na ocase a čelní útoky, 11. obranná palba, 12. kvalita posádky a zatížení, 13. formace. Každá lekce načte cvičný scénář (rozehranou hru si předtím uložte), zvýrazní příslušnou část obrazovky a dává úkoly – splníte je sami, nebo stiskněte „Ukaž mi“. Dokončené lekce jsou označeny ✔.

### 📝 Testy vědomostí
V 🎓 Výuka je pod lekcemi karta **📝 Testy vědomostí**:
- **Test k jednotlivým tématům** (13 témat podle lekcí, celkem 229 otázek, 9 až 24 na téma; test vybere 10) – otázky z pravidel; po každé odpovědi se ukáže, zda byla správná, krátké vysvětlení a číslo pravidla. Na konci lekce je tlačítko **📝 Test k lekci**.
- **Smíšený test** – 10 náhodných otázek ze všech témat.
- **Procvičit výpočty** – příklady, které se pokaždé vygenerují znovu a počítají se stejnými funkcemi jako ve hře: změna rychlosti a přenos (4.3), celková vzdálenost (3.1.2), FP a přenos polovičního FP (3.5), sloupec poměru sil (9.4), nadbytečná palebná síla (9.4), počet kritických zásahů (11.2), OC (6.1.3), pád/vývrtka (4.5), srážka (3.3), přetížení konstrukce (5.6), decel z nadměrné rychlosti (4.2), hloubka uvnitř CRR u čelního útoku (10.3), rychlostní modifikátor obranné palby (10.5), vybrání z vývrtky (4.5.2), Hammerhead (7).
- **Opakovat chyby** – otázky, na které jste odpověděli špatně; po správné odpovědi ze seznamu zmizí.
Program si pamatuje nejlepší výsledek každého testu (v tomto prohlížeči).

### Cvičné scénáře
Pod seznamem lekcí (🎓 Výuka) je karta **🎯 Cvičné scénáře** – 11 vymyšlených scénářů (nejsou z knihy) z letadel ve vašich kartách: Cvičný let mezi značkami, Nepřítel na ocase, Čelní střetnutí dvojic, Výškový souboj, Stuky nad frontou, Útok na bombardéry He 111, Šturmovik nad tankovou kolonou, Nad Kanálem 1940, Souboj dvou stíhačů, Útok na loď s AAA a Noční setkání. U každého je uvedeno, po které lekci se hodí. Po načtení se zadání a podmínky vítězství vypíšou do deníku; body za únik bombardérů přes okraj mapy program připíše sám. Scénáře jsou i v kartě Scénář.

## Rozložení obrazovky
- **Horní lišta:** číslo kola, přepínač *Taktická / OMT*, hlavní akce (+ Letoun, Další kolo, Zpět) a menu **☰ Soubor**.
- **Pravý panel:** nahoře šest skupin (Mise, Stůl, Boj, Moře, Prostředí, Data), pod nimi záložky vybrané skupiny. Panel si pamatuje poslední záložku v každé skupině.
- **Mapa:** vlevo nahoře stav vybraného letounu, vpravo zoom, dole popsaná tlačítka pohybu (Vlevo, Vpřed, Vpravo, Výš, Níž, Zpět; klávesy A, W, D, Q, E, Z).

## Pomůcky a kontroly
- Záložka **Data → Pomůcky a kontroly** zobrazí karty z vašich tabulek (klíč `aids` v souboru `tabulky-osobni.json`, nahrajete přes *Import tabulek*). Karty jdou hledat a filtrovat podle skupin.
- Karty s modifikátory mají zaškrtávací pole a součet. Tlačítko *Hodit* provede kontrolu (srážka, vývrtka, nebezpečný střemhlav, kompresibilita, přetížení, GLOC, spatření, seskok, útěk…) a zapíše výsledek do deníku.
- Karta *Čelní útok* spočítá CRR, odhodlání a modifikátor srážky.
- Tlačítka 📖 v kartách Letoun / Vzdálenosti / Lodě / TMG otevřou příslušnou pomůcku.

## Automatické výpočty (Boj → Souboj)
- **Palba:** odklon se spočítá z kurzů i letových poloh (9.3), dolet z mapy. Modifikátory LH, které program zná (pilot, eso/hrdina/mistr střelec, poškození, skluz, snap roll, G-rychlost, soulad křídlových zbraní, nesoulad vektoru vztlaku, kombinovaná rychlost, velikost cíle, velmi nízký odklon), se přičtou samy a vypíšou do deníku.
- **Kritické zásahy** se po palbě rozdělí podle kritického hodnocení zbraní (11.2), hodí se oblast i účinek s modifikátory ochrany a zapíší letounu.
- **Čelní útok (10.3)** – CRR a hod na odhodlání proběhnou při palbě automaticky.
- **Velká děla (10.4)** – samostatně, jen normální dávka, dvojnásobné zásahy i kritické zásahy, příští kolo decel 3.
- **Obranná palba (10.5)** – karta vybere zbraně ve výseči podle karty letadla, upraví sílu podle hodinové čáry a vyhodnotí po skupinách kritického hodnocení.
- **Kontroly na konci pohybu:** nebezpečný střemhlav, přetížení konstrukce, GLOC, srážka s nepřítelem (lze vypnout).
- **Body vítězství** se sčítají podle VP z karet.
- V kartě Letoun: vlastnosti pilota (eso, hrdina, mistr střelec) a přepínač „hodnoty v ( ) / [ ]“ pro nouzový boost a varianty.

## Průvodce kolem, sólo hra a další pomůcky
- **▶ Průvodce kolem** (nahoře na mapě): hodí iniciativu, vede letouny ve správném pořadí (tlačítko *Hotovo ▸* uzavře pohyb a vybere další), pak fáze boje a konec kola.
- **Plánovač pohybu:** žluté body před vybraným letounem ukazují, kam doletí rovně; klepnutím na bod letoun přeletí.
- **Formace:** zaškrtněte „členové automaticky opakují pohyb velitele“ – po pohybu velitele se posunou i ostatní (při zatáčkách zkontrolujte rozestavení).
- **Počítač hraje za stranu A/B** (Boj → Souboj): pohyb, střelba pevnými i obrannými zbraněmi. Jednoduchá taktika. Výšku mění jako hráč – přechodem letové polohy (nejnižší stupeň, který tabulka FATT a rychlost dovolí; decel z přechodu) a pak VFP v mezích 6.2 (mírná poloha ≤ ¼ FP, strmá ≤ ½ FP a alespoň 1 VFP); po dosažení výšky se vrátí do vodorovného letu. Ze svislé nebo převrácené polohy (např. ze scénáře) se nejdřív nejkratší cestou vrátí do vodorovného letu. Stoupá jen s rezervou rychlosti nad minimem (strmě jen s větší rezervou), při úhybu klesá.
- **Scénář:** řádky `délka = 20` a `výstup = B Z 5 loaded` (strana, okraj S/V/J/Z, VP, volitelně stav zatížení). Tlačítka *Opustil mapu* v kartě Letoun přičtou body; po posledním kole program vyhlásí výsledek.
- **Skrytý pohyb** (Prostředí → Oblačnost): nepřátelské letouny v oblaku nebo v noci mimo dohled se ukáží jen jako „?“.
- **Tisk záznamu letu** a **přehrání hry** po kolech (Stůl → Záznam letu); **soupiska pilotů** (Stůl → Posádka a spatření) přežije novou hru.


## Poznámky ke kartám (česky)
V záložce **Letoun** je karta „Poznámky ke kartě“ s českým překladem poznámek z karty letounu; zaškrtnutím „originál (EN)“ zobrazíte anglický text z knihy. Totéž platí pro karty lodí. V záložce **Letadla** lze oba texty upravovat (český i originál). Automatiky (výseče obranných zbraní, zaměřovače) čtou vždy originální anglický text, proto jej neměňte, pokud nechcete změnit chování výpočtů.

## Co program hlídá podle pravidel (kontrola z 12/2026)
- **Proletěné FP (3.5, 5.1, 5.2, 5.4, 8.2):** každý FP je HFP (▲ Vpřed) nebo VFP (↑/↓). Klonění, zatáčka a skluz/smyk nespotřebují FP navíc – provedou se, až letoun od posledního manévru proletí potřebný počet FP (karta Pohyb ukazuje „FP letu od posledního manévru“). FP klonění mezi LB a IL nebo RB a IR se započítají i do zatáčky. Posun skluzem je sám HFP. V zatáčkovém náklonu se rozlétaná zatáčka přenáší do dalšího kola. Na konci pohybu program upozorní, když nebyly vynaloženy všechny celé FP (nebo jich bylo víc), a zeptá se, zda pohyb přesto ukončit.
- **Rychlá tlačítka ⟲ ⟳ (lišta pod mapou, klávesy A/D):** zatáčka podle pravidel naposledy použitým stupněm (výchozí EZ); volné otočení žetonu při rozestavení jen polem Kurz v kartě Letoun.
- **Změna výšky a letová poloha (3.6, 6.1.3, 6.2):** výška se mění přechodem do stoupání či sestupu (karta Letová poloha, Pull ↑ / Push ↓) – teprve pak se nakloní příď i na ukazateli. Ve vodorovném letu program VFP (↑/↓) nedovolí (jen OC na konci pohybu); bez přechodu hlídá směr VFP podle polohy a nejvyšší počet (mírná ¼, strmá ½, svislá vše) a na konci pohybu upozorní na chybějící minimum (strmá ≥ 1, svislá > ½). V kole s přechodem rozhodují kódy FATT, ty program nekontroluje.
- **Vertikální výkruty (5.3):** ve svislém stoupání či sestupu tlačítka „VR ⟲ / VR ⟳“ (směr klonění). Klonění se splní proletěnými FP; podle nich je nejvyšší změna orientace 30° (jen HFP), 60° (HFP i VFP) nebo 90° (jen VFP). Ve stoupání se orientace mění proti směru klonění, v sestupu po směru; volitelně se náklon vrátí. Po vstupu do svislé polohy stupněm Free nebo EZ nebo o 2 a více kroků nelze na VR použít FP z první poloviny pohybu. Zatáčka v čistě svislém letu vyvolá upozornění.
- **Hammerhead (7):** po konci pohybu ve svislém stoupání při upraveném minimu ± 0,5 tlačítko „Ohlásit“ (ne s vyřazenou směrovkou ani v oblačnosti). V kole ohlášení letoun nesmí střílet, přenosy propadají; v dalším kole je pro pořadí třídy U a „Provést Hammerhead“ hodí s modifikátory pilota a výkonu: ≤ 60 obrat o 180° do svislého sestupu (náklon dle volby, rychlost = upravené minimum, MC 0), jinak rychlost upravené minimum − 0,5 a pád/vývrtka.
- **Snap Roll (7):** tlačítko ohlásí Snap Roll pro příští krok klonění – požadavek o 1 FP nižší (nejméně 1) a +3 decel.
- **Pád v zatáčce (4.6.1):** tlačítko „Pád v zatáčce“ hodí trvání ve FP (veterán 1+D5, řádný 2+D5, zelenáč 3+D5, nováček 6+D5, nadaný o 1 méně než veterán; nejvýše 2× rychlost), klonění v pádu (D10 směr, D5 FP rychlostí Snap Roll) a decel 5 + 1 za každý FP klonění. Po dobu pádu program nedovolí zatáčky, klonění, přechody ani manévry a odpočítává zbývající FP.
- **Výkon motoru (4.1, 4.3.1):** volnoběh ihned sníží počáteční rychlost o 0,5 (ne u proudových letounů) a max. dosažitelná rychlost je ½ uvedené max.; cestovní výkon dává nejvýše ⅓ vojenského accel (FVT) a snižuje max. dosažitelnou rychlost (F/MF −1,0 v HI+, −1,5 níže; ostatní menší z hodnot max −1,0 / max dle zatížení −0,5); ekonomický výkon = 0 accel, ½ max. dosažitelné dle zatížení.
- **4.4:** konečná rychlost ≥ max. dosažitelné bez sestupu → další accel ani přenos accel.
- **Změna výšky (6.1.3):** MC se zaokrouhluje nahoru, OC ve vodorovném letu nahoru, jinak dolů.
- **Přechody (FATT, 6.5):** stupeň *Free* (bez decel), push stupněm ET zakázán, NG jen u přechodů, které jsou podle FATT NG; NG přechod vyžaduje rychlost o stupeň vyššího stupně a zakazuje v kole kladné zatáčky a skluzy.
- **Pád a vývrtka (4.5):** nos o 3 polohy k VD (normálně potlačení, na zádech přitažení), náklon podle D10, všechny modifikátory z letových tabulek (str. 2); ve vývrtce náklon LB/RB, po vybrání LV a strmý sestup.
- **Přetížení konstrukce a GLOC (5.6, 5.7):** NG‑BT se počítá jako ET, NG‑HT jako BT; přirážky za další kroky, souvislá kola GLOC, anti‑G oblek, redout na 2 kola.
- **Stohy a srážky (3.2, 3.3):** stoh = přesně stejná výška; bezpečné limity podle formace a třídy; srážka automaticky hodí zásahy (4/3/2 D10) a kritické zásahy (1 za 3 zásahy).
- **Palba (kap. 9, 10):** nadbytečná palebná síla (−5/−10/−15), harmonizace A i B, kombinovaná rychlost (+5 za každý započatý bod nad 6,0), nesoulad vektoru vztlaku podle kroků náklonu a odklonu, smyk +30 / skluz +15, bez zaměřovače +40, soustředěná palba jen z ≥ 4 trupových zbraní; obranná palba hlídá omezení věží a ručních zbraní a úhyby cíle (+05).
- **Nováček a zelenáč (13.1):** nováček nesmí stupeň ET, Snap Roll ani zatáčky NG, vždy pálí dlouhou dávkou, raněný neútočí a nesedí nepříteli na ocase; zelenáč nesmí poloviční dávku a na ocas jen když jeho linie 12:00 kryje linii 6:00 cíle.
- **Zákazy palby:** letoun v pádu či vývrtce (ani obranná palba), pilot v GLOC/mrtvý/seskočil, po stupni ET v tomto kole (5.2), kolo začaté v pevné formaci (8.5.1); cíl mimo přední výseč 11–01 vyžaduje potvrzení (9.2).
- **Sezení na ocase (8.1.1):** navíc hlídá pád/vývrtku, M a H za obratnější třídou a pevnou formaci; letoun na ocase převezme iniciativu sledovaného a táhne hned po něm.
- **Iniciativa a pořadí (8.1):** třídy U, X (pevná formace), H, M, L a F (třídy jako LD, MD, M (T) se čtou správně), F a L podle zatížení; modifikátory hodu jen u F a L, +2 po sestřelu nepřítele v posledních 2 kolech, −1 za sestřeleného vlastního hrdinu/eso, +1 od velitele-hrdiny.
- **Zatáčky NG (5.9):** zatáčka proti směru náklonu je zatáčka se záporným přetížením – jen třídy F, L, M, jen řádný pilot a výš, nejvýše BT, ne po přechodu pull; minimum o stupeň vyšší; připomene ztrátu 100 ft za 30° z normálního náklonu.
- **Klapky, sloty, nadaný pilot (5.8, 13.3, 16.3.1):** snížení minima stupně o 0,5 (nejvýše 0,5 celkem), +1 decel za 30°/krok a mod. střelby +15 podle pravidel; přistávací klapky snižují upravené minimum o 0,5; zaseknuté nebo právě vysouvané klapky výhody nedávají.
- **Kritické zásahy (11.2):** 30–35 mm každý druhý kritický zásah dvojitý (podle sudého/lichého hodu), 37–45 mm dvojnásobné a ≥ 50 mm trojnásobné poškození i kritické zásahy, oblast se u násobného zásahu hází jednou; mod. oblasti −2 při zásahu z linie 12:00, −1 u vícemotorového cíle i u obranné palby.
- **Zatížení a dostup (kap. 12):** +1 FP k náklonu a skluzu (přetížený, zatížený s ≥ ½ nákladu pod křídly, těžce poškozený); nad dostupem podle zatížení poloviční výkon a dvojnásobný decel ze stoupání, zatáček a manévrů, o víc než 3 000 ft výš výkon 0.
- **Změna výšky (6.1.3, 6.2):** MC podle počáteční polohy, OC podle konečné a jen ve směru polohy (kromě vodorovného a čistě svislého letu, kde je ± do ¼+).
- **Sloty a protiběžné vrtule** se nastaví samy podle poznámek na kartě letadla; počet motorů se bere z karty.
- **Modifikátory srážky (3.3, 10.5):** velikost 5× největší, útok na vzdálenost 0 +5, kvalita pilota, který srážku vyvolal (nováček +10, zelenáč +5, veterán/nadaný −5, hrdina/eso −5), čelní vjezd do stohu (hodiny 10–2) + kombinovaná rychlost, vjezd zezadu (4–8) −5 a dalších −5, je‑li pomalejší než všichni; ve vývrtce se směr nepočítá; letoun, který právě úspěšně provedl „tailing“, se se svým cílem nesráží; při palbě na vzdálenost 0 se srážka hází automaticky (ne po explozi cíle).
- **Kritický zásah palivové nádrže (11.2):** mod. oblasti z ochrany paliva, −2 za dřívější zásah nádrže, −1 s přídavnými nádržemi, −1 za velký únik, −3 u raketového motoru; řádek „ochrana paliva“ se vyhodnotí sám (bez ochrany požár, jinak únik).
- **Pád a vývrtka – další modifikátory:** vyřazené směrovky +30 (a vybrání z vývrtky nelze), nikdo neřídí (pilot mrtev/vyřazen, GLOC) +30 (vybrání nelze), nevyvážený výkon u vícemotorového letounu +20; vynucení vývrtky (řádný a lepší pilot) má obrácený mod. kvality pilota a +20.
- **Aktualizace tabulek:** osobní verze při spuštění nahradí tabulky, které jste sami neupravili, novou verzí (stará se uloží do `G.tablesBackup`); vlastní úpravy zůstanou.

## Známá omezení (stav po kontrole z 12/2026)
**Doprogramováno podle pravidel:**
- **Opuštěná zatáčka (5.2):** v řádku zatáčky je volba „opustit“ + tlačítko ✖. Decel za opuštěnou zatáčku (jeden krok 30° zvoleného stupně) se přesto započítá, stupeň ET se považuje za zahájený (zákaz střelby), za kolo lze opustit jen jednu zatáčku a jen z zatáčkového náklonu.
- **Klonění v pádu ve svislém letu (4.6.1):** každý krok klonění v pádu je zároveň vertikálním výkrutem o 90° – orientace se změní podle směru klonění (ve stoupání opačně, v sestupu stejně).
- **Olej na krytu kabiny (11.2):** při kritickém zásahu motoru „únik oleje“ program hodí D10 (lichá = olej na krytu při motoru v přídi – zeptá se, zda je motor v přídi; sudá = doutnající olej). Olej na krytu brání sezení na ocase, dává −2 k iniciativě a +10 k hodu na nehodu při přistání; k hodu na zásah se přičte +40 za vyřazený zaměřovač a v noci (při zapnutém nočním režimu) nelze střílet do přední výseče 11–1, která je mrtvý úhel.

**Zatím nehlídáno nebo zjednodušeno** (kontrolujte sami podle pravidel):
- **Kódy FATT:** tabulky FATT jsou v pravidlech jen kruhový diagram a v datech programu jsou pouze počty kroků přechodu, ne kódy (V/H, rozsahy, RV, NG); proto se kódy FATT v kole s přechodem nevyhodnocují. Doplnit je lze až po přepsání obou FATT do datové tabulky.
- **Výkrut o 180° přes hranu hexu (5.3):** program neposouvá letoun při změně orientace z hrany hexu, proto možnost zůstat na hraně nelze použít; polohu upravte ručně na mapě.
- **Ohlášení manévru:** každá akce v programu je zároveň ohlášením; samostatné ohlášení před manévrem se nesleduje (výjimka: Hammerhead a Snap Roll).
- **Decel zatáčky:** přičítá se při dokončení (nebo opuštění) zatáčky, celkem stejně jako při zahájení; u nedokončené a neopuštěné zatáčky se nepřičte.
- **Směr skluzu:** odpovídá textu 5.4 (skluz ve směru náklonu, v LV na obě strany; smyk proti náklonu, jen v LB/RB). Diagram 5.4 je pro kontrolu příliš nepřehledný, program podle něj nic dalšího nehlídá (např. nepovinnou ztrátu 100 ft při skluzu).
- **Vzdálenost při výšce 500 ft (`vdist`):** pravidlo je nejednoznačné a program ho řeší jedním výkladem; u hraničních případů ověřte v pravidlech.
- **Počítač (AI):**
  - mění výšku jen z vodorovné, mírné a strmé polohy (ze svislé či převrácené se nejdřív vrací do vodorovné);
  - mezní rychlost, nad kterou začíná stoupat, je volba programu, v pravidlech není;
  - bombardéry drží kurz i výšku.
