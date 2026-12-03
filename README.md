# Volné kino

Aplikace pro Android TV a telefony (Android 6+): katalog legálně dostupných filmů, dokumentů a krátkých filmů s vlastním přehrávačem.

## Instalace
1. Zkopírujte `VolneKino-1.3.apk` na flash disk (nebo ho stáhněte do zařízení).
2. V televizi povolte instalaci z neznámých zdrojů pro správce souborů, kterým APK otevřete.
3. Otevřete APK a nainstalujte. Aplikace se objeví mezi aplikacemi jako „Volné kino“.

## Ovládání
- Šipky = pohyb, OK = výběr, Zpět = o krok zpět (v kořeni ukončí aplikaci).
- V přehrávači: vlevo/vpravo posun, tlačítka pro pauzu, hlasitost, titulky a rychlost; fungují i multimediální klávesy ovladače.

## Online katalog
Aplikace si při startu stahuje `catalog.json` z kořene tohoto repozitáře (větev `main`):
`https://raw.githubusercontent.com/alesprochazka-cpu/Volne-KINO/main/catalog.json`.
Repozitář proto musí být veřejný. Když se stažení nepovede, použije se katalog vestavěný v aplikaci.
Nové filmy = nahrát do repozitáře nový `catalog.json`; aplikace se nepřeinstalovává. Adresu lze změnit v Nastavení (⚙).

## Aktualizace bez přeinstalace
- **Filmy:** aplikace při startu stahuje `catalog.json` z kořene repozitáře.
- **Rozhraní:** aplikace při startu porovná `app/src/main/assets/www/manifest.json` na GitHubu s číslem verze, které má u sebe.
  Je-li na GitHubu vyšší `v`, stáhne soubory uvedené v manifestu a použije je při příštím spuštění.
  Po úpravě `index.html`, `app.js` nebo `style.css` proto vždy zvyšte `v` v manifestu.
- Nové APK / zip je potřeba jen při změně nativní části (`MainActivity.java`, `desktop/*.js`).

## Windows
Složka `desktop/` je obal pro Windows (Electron). Před zabalením zkopírujte `app/src/main/assets/www` do `desktop/www`.

## Obnova katalogu a sestavení
    python3 tools/wd.py      # Wikidata: filmy evidované jako volné dílo s odkazem na Internet Archive
    python3 tools/ia.py      # ověření souborů na Internet Archive
    python3 tools/yt.py      # seznamy videí z oficiálních YouTube kanálů + test vložitelnosti
    python3 tools/build.py   # catalog.json
    gradle assembleRelease   # APK; vyžaduje podpisový klíč volnekino.keystore v kořeni (není v repozitáři)

## Zdroje
- Internet Archive – filmy, které Wikidata eviduje jako volné dílo: americké, a z ostatních zemí jen ty, jejichž režisér, scenárista i skladatel zemřeli před více než 70 lety. Bez reklam.
- YouTube – oficiální kanály studií, archivů, vysílatelů a licencovaných distributorů; seznam je v `data/yt_sources.json`. Oficiální vložený přehrávač, reklamy YouTube se neblokují.
