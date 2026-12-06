# Fighting Wings – stůl (osobní pomůcka)

Návod, jak program stáhnout, spustit a zálohovat: [NAVOD.md](NAVOD.md).
Otevřete `index.html` v prohlížeči (funguje offline; dotykové ovládání, k iPadu viz NAVOD.md, ověřeno jen v emulaci). Obsahuje šestihrannou mapu s polohami ve středu i na hranách hexů,
žetony letadel, měření vzdáleností (3.1.2), rychlost/FP/přenosy (kap. 3–4), kostky, editor letadel (ADC) s exportem JSON a tisk žetonů.
Tabulky z knihy pravidel v programu nejsou – vložíte je v kartě „Tabulky“ jako vlastní data. Data v „Ukázka stíhač“ jsou vymyšlená.

Další funkce: dráha letu za kolo, hodinové linie a výseče kolem vybraného letounu, směr a úhel k cílům, upozornění na srážku,
zatáčky podle vaší tabulky „turn“, iniciativa, poškození, munice, pilot, strana, klávesy W/A/D (pohyb), Q/E (výška), Z (zpět).

Tabulky (karta „Tabulky“, vlastní JSON): `fvt` (zlomky FP), `accdec` (accel/decel na 100 ft; stoupání přičítá decel, klesání accel),
`crit` (oblasti a účinky kritických zásahů, hody D10 s modifikátory). Šablony formátů jsou ve vstupních polích.

Změna výšky MC/OC: tabulka `alt` (zlomky podle letové polohy LVL/MILD/STEEP/VERT) + `fvt`; MC se použije jednou za kolo, OC s kontrolou limitu.

## Karty letadel (ADC)
Formát karty v programu odpovídá originálním kartám (výkony po pásmech, power vs. speed, banking/side slip, zbraně, útočné faktory).
`tools/adc2json.py` převede karty z PDF na JSON: `python3 tools/adc2json.py letadla.json karta1.pdf karta2.pdf` (potřebuje `pdftotext`).
V kartě „Letadla“ pak tlačítkem „Import“ nahrajete celý soubor naráz. Soubor s kartami (`letadla-osobni.json`) a PDF jsou z git vyloučené – jsou to cizí autorská data.

Další moduly: AAA (kap. 24), noc (kap. 32), lodě (kap. 26–31). Vlastní hodové tabulky (`rolls`) pro požár, únik a kritické zásahy lodí
(`shipSurface`, `shipInternal`, `shipFloat`). Akce v tabulkách: dead, kia, fireL+1, hits+5, flood+1, sink atd.

Příklady scénářů (vymyšlené) jsou ve složce `priklady/` a také v kartě Scénář (výběr „příklad“). Obsahují letadla z karet, které jsou mimo repozitář;
chybějící karty program při načtení nahradí prázdnými a upozorní.
