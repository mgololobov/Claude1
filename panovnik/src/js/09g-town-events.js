// Návrat kupecké karavany.
SPECIAL._karavana = { t: (s, e) => e.g > e.amt ? "Karavana se vrátila se ziskem" : e.g ? "Karavana přišla o část zboží" : "Karavana je ztracena",
  txt: (s, e) => e.bad ? `Karavanu do města ${CARAVANS[e.k].n} přepadli na cestě. ${e.g ? `Kupci zachránili zboží za ${e.g} zl z vložených ${e.amt} zl.` : `Vložených ${e.amt} zl je pryč.`}` : `Z města ${CARAVANS[e.k].n} se vrátily plné vozy. Za vložených ${e.amt} zl jsi dostal ${e.g} zl.`, ch: [{ t: "Dobrá", e: () => "" }] };
