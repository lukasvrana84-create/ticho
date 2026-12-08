// Dechové programy a jejich časová osa. Fáze: in nádech, in2 dodatečný nádech, hold zadržení s plnými plícemi,
// out výdech, hold2 pauza s prázdnými plícemi, ret zadržení po výdechu se stopkami, rin obnovovací nádech.
import { D } from './store.js';

export const GROUPS = [['rano', 'Ráno na nakopnutí'], ['stres', 'Při stresu'], ['klid', 'Zklidnění'], ['spanek', 'Před spaním'], ['vlastni', 'Vlastní rytmus']];

const SAFE = 'Dýchejte vsedě nebo vleže. Když se vám zatočí hlava, brní prsty nebo je vám nevolno, přestaňte a dýchejte normálně.';
export const PROGRAMS = [
  { id: 'wake', g: 'rano', name: 'Ranní probuzení', sum: 'Jemně nabudí tělo bez přetěžování dechu.', ph: [['in', 4], ['hold', 1], ['out', 2]], min: 2, sky: ['#FFD9A8', '#FF9FB2'],
    how: 'Delší nádech nosem do břicha a hrudníku, krátký uvolněný výdech ústy. Tempo je kolem deseti dechů za minutu, takže nehrozí přetlakování dechu. Vhodné po probuzení nebo při odpolední únavě.',
    ev: ['slabé', 'Delší nádech než výdech mírně zvyšuje bdělost. Kvalitní studie na tento konkrétní rytmus chybí.'], safe: SAFE },
  { id: 'wim', g: 'rano', name: 'Aktivační dech (inspirováno W. Hofem)', sum: 'Kola hlubokých nádechů a zadržení dechu po výdechu.', mode: 'wim', sky: ['#FFC48A', '#FF7A7A'], lock: true,
    how: 'Kolo začíná 20–30 hlubokými nádechy nosem nebo ústy a volnými výdechy. Po posledním výdechu dech zadržíte, stopky běží. Jakmile ucítíte potřebu, nadechněte se zhluboka a 15 sekund zadržte. Pak následuje další kolo.',
    ev: ['slabé', 'Malé studie ukazují vliv na stresové hormony a imunitní odpověď. Na tinnitus důkazy nejsou. Rychlé dýchání snižuje oxid uhličitý v krvi, což může vyvolat závrať, brnění nebo poruchu srdečního rytmu.'],
    safe: 'Jen vsedě nebo vleže. Nikdy ve vodě, při řízení ani ve stoje. Při závrati přestaňte. Nevhodné při poruchách srdečního rytmu, epilepsii, nízkém tlaku a v těhotenství bez souhlasu lékaře. Proto je program ve výchozím stavu vypnutý.' },
  { id: 'sigh', g: 'stres', name: 'Fyziologický povzdech', sum: 'Nejrychlejší způsob, jak v akutním stresu zpomalit.', ph: [['in', 2], ['in2', 1], ['out', 6]], min: 2, sky: ['#C9B6FF', '#FFB3C7'],
    how: 'Nadechněte se nosem, a než vydechnete, krátce se nosem ještě „dosajte“. Pak pomalu a dlouze vydechněte ústy. Stačí pár opakování.',
    ev: ['střední', 'Randomizovaná studie (Balban a kol., 2023): pět minut denně zlepšilo náladu a snížilo dechovou frekvenci víc než meditace.'], safe: SAFE },
  { id: 'box', g: 'stres', name: 'Box dýchání 4-4-4-4', sum: 'Pravidelný čtverec dechu pro soustředění pod tlakem.', ph: [['in', 4], ['hold', 4], ['out', 4], ['hold2', 4]], min: 3, sky: ['#B5C8FF', '#C9B6FF'],
    how: 'Čtyři sekundy nádech nosem, čtyři zadržet, čtyři výdech, čtyři pauza. Zadržení dělejte uvolněně, bez tlačení.',
    ev: ['slabé až střední', 'Pomalé dýchání obecně snižuje stres. Box dýchání samotné je zkoumané málo.'], safe: SAFE },
  { id: 'res', g: 'klid', name: 'Rezonanční dýchání', sum: 'Pomalý rovnoměrný dech, který zklidní tělo i hlavu.', ph: [['in', 5.5], ['out', 5.5, 'n']], min: 5, sky: ['#C9B6FF', '#FFD6E2'],
    how: 'Dýchejte nosem do břicha, výdech volně nosem, bez tlačení. Kolem 5,5 dechu za minutu se srdeční rytmus a dech „sladí“ a zvýší se variabilita srdečního tepu.',
    ev: ['střední', 'Studie a přehledy ukazují snížení stresu a úzkosti. Na tinnitus samotný přímý důkaz není, pomáhá ale zvládat stres, který ho zhoršuje.'], safe: SAFE },
  { id: 'oki', g: 'klid', name: 'Okinaga', sum: 'Dlouhý klidný výdech pro hluboké uvolnění.', ph: [['in', 5], ['hold', 2], ['out', 10]], min: 5, sky: ['#A8E0D8', '#C9B6FF'],
    how: 'Nádech nosem do podbřišku, krátké zastavení a velmi pomalý, plynulý výdech ústy jako přes brčko. Výdech má být asi dvakrát delší než nádech.',
    ev: ['slabé', 'Japonská tradice „dlouhého dechu“. Prodloužený výdech prokazatelně zklidňuje, tento styl je ale zkoumaný málo.'], safe: SAFE },
  { id: 's478', g: 'spanek', name: 'Dech 4-7-8', sum: 'Klidný rytmus na usínání.', ph: [['in', 4], ['hold', 7], ['out', 8]], min: 3, sky: ['#7E8CE0', '#3D3A7A'],
    how: 'Nádech nosem na čtyři, zadržení na sedm, výdech ústy na osm. Začněte zhruba čtyřmi koly, délku přidávejte postupně.',
    ev: ['slabé', 'Oblíbená technika s malým počtem studií. Pomalý dech s dlouhým výdechem uvolnění podporuje.'], safe: SAFE + ' Zadržení dechu dělejte uvolněně, bez tlaku v hrudníku.' },
  { id: 'x46', g: 'spanek', name: 'Prodloužený výdech 4-6', sum: 'Jednoduchý začátek, výdech o něco delší.', ph: [['in', 4], ['out', 6, 'n']], min: 5, sky: ['#8FA7E8', '#4B4F9A'],
    how: 'Nádech nosem na čtyři, výdech nosem na šest. Když vám to jde snadno, zkuste verzi 4-8.',
    ev: ['střední', 'Prodloužený výdech aktivuje uklidňující (parasympatickou) část nervového systému.'], safe: SAFE },
  { id: 'x48', g: 'spanek', name: 'Prodloužený výdech 4-8', sum: 'Hlubší zklidnění před spaním.', ph: [['in', 4], ['out', 8]], min: 5, sky: ['#6F7FD6', '#2E2B66'],
    how: 'Nádech nosem na čtyři, pomalý výdech ústy na osm.',
    ev: ['střední', 'Stejný princip jako 4-6, výraznější zklidnění.'], safe: SAFE },
  { id: 'own', g: 'vlastni', name: 'Vlastní rytmus', sum: 'Nastavte si nádech, zadržení a výdech podle sebe.', custom: true, min: 5, sky: ['#D6C8FF', '#FFC9D9'],
    how: 'Délky fází nastavíte níže. Výdech by měl být stejně dlouhý nebo delší než nádech.', ev: ['podle rytmu', 'Pomalé dýchání do 6–10 dechů za minutu obecně uvolňuje.'], safe: SAFE },
];
export const prog = id => PROGRAMS.find(p => p.id === id);
export const phasesOf = p => p.custom ? [['in', D.breath.custom.in], ['hold', D.breath.custom.hold], ['out', D.breath.custom.out], ['hold2', D.breath.custom.hold2]].filter(x => x[1] > 0) : p.ph;
export const lenOf = p => D.breath.len[p.id] || p.min;
export const cycleSec = p => phasesOf(p).reduce((a, x) => a + x[1], 0);

export const LABEL = { in: 'Nádech', in2: 'Ještě nádech', hold: 'Zadrž', out: 'Výdech', hold2: 'Pauza', ret: 'Zadrž po výdechu', rin: 'Hluboký nádech', fast: 'Nádech' };
export const SAY = { in: 'Nádech', in2: 'Ještě', hold: 'Zadrž', out: 'Výdech', hold2: 'Pauza', ret: 'Vydechni a zadrž', rin: 'Hluboký nádech a zadrž' };
export const COLOR = { in: '#7B4DFF', in2: '#9B6BFF', hold: '#B35CFF', out: '#4C7DFF', hold2: '#8E9BFF', ret: '#E0609A', rin: '#7B4DFF' };
const MIN = 0.3;

// Časová osa: pole kroků {k, d (s, null = do klepnutí), a, b (velikost kruhu na začátku a konci), via, round}.
export function timeline(p) {
  const S = [];
  if (p.mode === 'wim') {
    const R = D.breath.rounds, N = D.breath.breaths;
    for (let r = 1; r <= R; r++) {
      for (let i = 1; i <= N; i++) { S.push({ k: 'in', d: 1.7, a: MIN, b: 1, via: 'n', round: r, n: i, quick: 1 }); S.push({ k: 'out', d: 1.5, a: 1, b: MIN, via: 'm', round: r, n: i, quick: 1 }); }
      S.push({ k: 'ret', d: null, a: MIN, b: MIN, round: r, max: 120 });
      S.push({ k: 'rin', d: 2.5, a: MIN, b: 1, via: 'n', round: r });
      S.push({ k: 'hold', d: 15, a: 1, b: 1, round: r });
      S.push({ k: 'out', d: 4, a: 1, b: MIN, via: 'm', round: r });
    }
    return S;
  }
  const ph = phasesOf(p), cyc = cycleSec(p), n = Math.max(1, Math.round(lenOf(p) * 60 / cyc));
  const hasIn2 = ph.some(x => x[0] === 'in2');
  for (let r = 1; r <= n; r++) {
    let s = MIN;
    for (const [k, d, via] of ph) {
      const b = k === 'in' ? (hasIn2 ? 0.82 : 1) : k === 'in2' ? 1 : k === 'out' ? MIN : s;
      S.push({ k, d, a: s, b, via: k === 'in' || k === 'in2' ? 'n' : k === 'out' ? (via === 'n' ? 'n' : 'm') : null, round: r });
      s = b;
    }
  }
  return S;
}
export const estSec = S => S.reduce((a, s) => a + (s.d ?? 60), 0);
