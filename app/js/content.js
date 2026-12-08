// Odborný obsah: síla důkazů, varovné příznaky, relaxační tóny a ověřené odkazy (ověřeno 12/2026).

export const EV = { // síla důkazů → barva štítku
  'silné': 'g', 'střední': 'g', 'slabé až střední': 'o', 'slabé': 'o', 'chybí': 'r', 'nedoporučeno': 'r', 'podle rytmu': '',
};

export const WARN = [
  ['Náhlé zhoršení sluchu na jednom uchu (během hodin až dnů)', 'Ještě týž den k ORL nebo na pohotovost. Léčba má smysl hlavně v prvních dnech.'],
  ['Nový pulzující tinnitus nebo výrazná změna toho stávajícího', 'Objednat se k ORL. Jde o to vyloučit cévní příčinu.'],
  ['Silná závrať, slabost nebo pokles poloviny obličeje, porucha řeči, prudká bolest hlavy', 'Volejte 155 nebo 112.'],
  ['Bolest ucha, výtok, horečka', 'Praktický lékař nebo ORL.'],
  ['Tinnitus vás vyčerpává, nemůžete spát, máte úzkosti nebo myšlenky na sebepoškození', 'Řekněte to lékaři. Okamžitě pomůže Linka první psychické pomoci 116 123 (nonstop, zdarma), při ohrožení 155.'],
];

export const METHODS = [
  { n: 'Vysvětlení a porozumění tinnitu', ev: 'střední', t: 'Doporučují ho všechna hlavní doporučení (NICE 2020, evropské 2019, americké AAO-HNS 2014) jako základ. Když víte, co tinnitus je a že není nebezpečný, mozek ho přestává brát jako hrozbu.' },
  { n: 'Kognitivně-behaviorální terapie (KBT)', ev: 'střední', t: 'Nejlépe doložená metoda na snížení obtěžování a dopadu na život (přehled Cochrane 2020). Hlasitost tinnitu nemění, mění ale vztah k němu. Dostupná u psychologa i jako online program.' },
  { n: 'Naslouchadlo při ztrátě sluchu', ev: 'slabé až střední', t: 'Při ztrátě sluchu ho doporučení řadí na první místo. Usnadní poslech a vrátí mozku chybějící zvuky. Na samotný tinnitus jsou důkazy méně jisté, na lepší slyšení silné.' },
  { n: 'Zvuková terapie (šum, příroda)', ev: 'slabé až střední', t: 'Tichý zvuk zmenšuje kontrast mezi tinnitem a tichem a usnadňuje zvykání. Samotná má slabší důkazy, v kombinaci s poradenstvím je běžnou součástí léčby. Hrajte tišeji než tinnitus.' },
  { n: 'Habituace podle TRT', ev: 'slabé až střední', t: 'Poradenství spojené s dlouhodobým tichým zvukem (měsíce). Velká studie (Scherer 2019) prokázala zlepšení, ale podobné jako u běžné péče.' },
  { n: 'Zvuk s vyříznutým pásmem (notched)', ev: 'slabé', t: 'Hudba nebo šum bez pásma kolem frekvence tinnitu. Výsledky studií jsou smíšené, větší studie přínos nepotvrdily. Hodí se jen jako jedna z možností, když vám vyhovuje.' },
  { n: 'Relaxace, mindfulness, dechová cvičení', ev: 'střední', t: 'Snižují stres, který tinnitus zesiluje. Program mindfulness pro tinnitus (McKenna 2017) zlepšil obtěžování. Dechová cvičení pomáhají se stresem, na tinnitus přímo zkoumaná nejsou.' },
  { n: 'Péče o spánek', ev: 'silné', t: 'KBT pro nespavost je nejlépe doložená léčba nespavosti. Pravidelný režim, postel jen na spaní, tichý zvuk v noci a omezení kofeinu a alkoholu večer.' },
  { n: 'Léky a doplňky (betahistin, ginkgo, zinek, melatonin)', ev: 'nedoporučeno', t: 'Přehledy Cochrane nenašly přínos betahistinu (2018) ani ginkga (2022) na tinnitus. Doplňky a byliny mohou ovlivnit srdeční rytmus a tlak, proto jen po poradě s lékařem.' },
  { n: 'Solfeggio tóny, binaurální rytmy', ev: 'chybí', t: 'Mnoha lidem jsou příjemné na relaxaci. Na tinnitus důkazy nejsou a nejde o léčbu.' },
];

export const MIXING = 'Bod mísení: zesilujte, dokud se zvuk nezačne s tinnitem prolínat, a pak trochu ztlumte. Tinnitus má být pořád slyšet. Mozek si na něj zvyká, jen když ho slyší, a přehlušení může zvykání zpomalit. Hrajte vždy tiše, raději reproduktor nebo otevřená sluchátka.';

export const SOLF = [
  { id: 'f528', f: 528, n: '528 Hz', t: 'Nejoblíbenější tón, často označovaný jako „tón lásky“. Měkký a klidný.' },
  { id: 'f432', f: 432, n: '432 Hz', t: 'Oblíbené „přirozené ladění“. Teplý, příjemný tón na odpočinek.' },
  { id: 'f396', f: 396, n: '396 Hz', t: 'Tradičně spojovaný s uvolněním napětí a obav.' },
  { id: 'f174', f: 174, n: '174 Hz', t: 'Nejhlubší z řady, hodí se k uvolnění těla.' },
  { id: 'f639', f: 639, n: '639 Hz', t: 'Tradičně spojovaný s harmonií a vztahy. Jasnější tón.' },
];
export const BEATS = [
  { id: 'alfa', beat: 10, f: 200, n: 'Alfa 10 Hz', t: 'Klidná bdělost, uvolnění během dne.' },
  { id: 'theta', beat: 6, f: 180, n: 'Theta 6 Hz', t: 'Hluboká relaxace, meditace.' },
  { id: 'delta', beat: 2, f: 150, n: 'Delta 2 Hz', t: 'Před spaním a k usínání.' },
];
export const BIN_NOTE = 'Binaurální rytmy fungují jen ve sluchátkách, protože každé ucho dostává jiný tón a rozdíl vzniká až v mozku. Při rozdílném sluchu uší může být efekt slabší. Proto jsou tóny nízké (150–200 Hz), kde bývá sluch zachovaný nejlépe. Pokud jedno ucho tón slyší slaběji, vyrovnejte to posuvníkem uší, nebo zvolte izochronní tóny. Ty fungují i jedním uchem a z reproduktoru. Důkazy: metaanalýzy ukazují malý vliv na úzkost, výsledky jsou nejednotné. Jde o relaxaci, ne o léčbu.';

export const LINKS = [
  ['Tinnitus UK', 'https://tinnitus.org.uk', 'Britská charita, srozumitelné a odborně kontrolované informace.'],
  ['American Tinnitus Association', 'https://www.ata.org', 'Přehled léčby a výzkumu.'],
  ['Doporučení NICE NG155', 'https://www.nice.org.uk/guidance/ng155', 'Odborné doporučení pro péči o tinnitus (2020).'],
  ['ReSound Tinnitus Relief (iPhone)', 'https://apps.apple.com/app/id928432517', 'Zdarma, zvuky a relaxace. Funguje bez naslouchadla.'],
  ['Oto (iPhone)', 'https://apps.apple.com/app/id1528362618', 'KBT program pro tinnitus v angličtině, nejvíc publikovaného výzkumu.'],
  ['Linka první psychické pomoci', 'https://www.linkapsychickepomoci.cz', 'Telefon 116 123, nonstop a zdarma.'],
];
