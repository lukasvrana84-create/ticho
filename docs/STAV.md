# Stav projektu Ticho

Fáze: **nasazeno na stálé adrese** https://lukasvrana84-create.github.io/ticho/ (8. 12. 2026)

## Struktura
- `app/` je celá aplikace (HTML, CSS, moduly JavaScriptu), nic se nesestavuje.
  - `store.js` data, převody formátů, záloha, průběžný zápis přehrávání
  - `sound.js` generátory šumu a přírodních zvuků, relaxační tóny, test frekvence, signály a hlas, časovač se ztlumením
  - `breath.js` dechové programy a časová osa, `breathui.js` detail a průběh cvičení
  - `content.js` odborné texty, síla důkazů, varovné příznaky, odkazy
  - `ui.js` společné prvky, `app.js` obrazovky, `pwa.js` + `sw.js` aktualizace a offline
- `nahled/` statický náhled obrazovek (schválený 8. 12. 2026).
- `.github/workflows/nasadit.yml` zveřejní `app/` na GitHub Pages po každém nahrání do větve main a doplní číslo verze.
- Místní spuštění: server `ticho` v `.claude/launch.json` (port 4182). `tools/dev-build.txt` s libovolným textem zapne místní zkoušku aktualizací (potom soubor smaž a odregistruj service worker).
- `tools/icons.ps1` vytvoří ikony.

## Zveřejnění změny
Ulož změny do Gitu a nahraj větev main (`git push`). Za půl minuty je nová verze na adrese. Repozitář: https://github.com/lukasvrana84-create/ticho (veřejný, schváleno uživatelem). Pages: zdroj „GitHub Actions“. Git je v `C:\Program Files\Git\cmd`. Přihlášení si pamatuje Windows.

## Pravidla při změnách
- Nový soubor aplikace přidej i do seznamu `FILES` v `sw.js`.
- Změna formátu dat: zvyš `VERSION` v `store.js` a přidej krok do `STEPS`.
- `CLAUDE.md` obsahuje zdravotní údaje a do veřejného úložiště nepatří (`.gitignore`). Ani kód nesmí obsahovat nic osobního.

## Rozhodnutí
- Všechny zvuky se generují v telefonu (šumy, déšť, potok, moře, les, tóny). Žádné nahrávky, proto offline a bez licencí.
- Strop hlasitosti aplikace 60 % (nastavitelný). Pravé ucho se nikdy nezesiluje automaticky, vyvážení je ruční.
- Test frekvence: výchozí ucho levé (opačné), kontrola oktávy, doporučeno opakovat 3× (střední hodnota).
- Aktivační dech (W. Hof) je ve výchozím stavu vypnutý, zapíná se po potvrzení porady s lékařem. Ranní program místo něj je bez hyperventilace.
- Binaurální rytmy na nízkých nosných (150–200 Hz), alternativa izochronní tóny.
- Konec a ztlumení časovače plánuje zvukové vlákno, takže proběhnou i při zamčeném displeji, i když JavaScript stojí.
- Denní program 2× 30 min počítá minuty zvukové terapie a spánkového zvuku, blok se počítá od 5 min.

## Ověřeno 8. 12. 2026
- **Automaticky v prohlížeči:** všech 8 obrazovek se vykreslí, 10 dechových programů dá správnou časovou osu, čištění a převod dat, odmítnutí cizí a novější zálohy, obnova přehrávání po nečekaném zavření, generátory zvuků bez přebuzení, úrovně šumů a tónů, „jen pravé ucho“ hraje opravdu jen vpravo, test frekvence od začátku do uložení.
- **V prohlížeči na počítači:** dechové cvičení s odpočtem 3–2–1, kruhem a shrnutím, přehrávání a zastavení terapie, ztlumení a konec časovače spánku, deník s grafem a „Co vám pomáhá“, světlý a tmavý režim, offline start na `/` i `/index.html`, odložení aktualizace během přehrávání a přechod na novou verzi po zastavení bez ztráty deníku.
- **Na stálé adrese (prohlížeč na počítači):** aplikace se nainstaluje pro offline provoz, adresa bez lomítka se přesměruje a otevře, druhá verze se po otevření sama načetla a deník zůstal zachovaný.
- **Fyzický iPhone: neověřeno.** Hlavně: zvuk při zamčeném displeji, český hlas, nezhasínání displeje, ikona na ploše.

## Známá omezení
- Hraní při zamčeném displeji spoléhá na nastavení zvukové relace (Safari 16.4+) a tichou smyčku. Na iPhonu je nutné ověřit.
- Český hlas závisí na hlasech staženích v iPhonu (Nastavení › Zpřístupnění › Předčítání).
- Nezhasínání displeje používá Wake Lock, režim nízké spotřeby ho může zakázat.
- Pulzující složku tinnitu test frekvence neměří.
- Data jsou jen v telefonu, přenos zajišťuje záloha.
- V počítači chybí Node.js a GitHub CLI. Syntaxi kontroluje až nasazení.
