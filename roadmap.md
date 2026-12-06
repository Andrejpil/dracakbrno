# Redesign boje

## Český export ceníku
- [x] Upřesnit výběr dostupnosti podle typů sídel.
- [x] Zjednodušit export na ID, název produktu, cenu v md a dostupnost; ověřit výstup.

## Deset úkolů — postupně, každý otestovat a oznámit dokončení
- [x] 1. Boj na blízko / dálku u bestií podle síly / obratnosti.
- [x] 1.2 Inventář bestií: seznam zbraní (síla, zranění, na blízko/střelecká) a zbrojí (obrana), výběr ze seznamu s náhodnou zbraní, beze zbraně jen bonus SÍL/OBR bestie; útok = bonus SÍL/OBR + síla zbraně (zranění), obrana = bonus OBR + zbroj.
- [x] 1.3 Vážená výbava: obrana zbraní, jednoruční/obouruční zbraně, náhodná zbroj a štít; samostatných 100 % pro zbraň, zbroj a štít, zbytek bez výbavy; štít jen bez obouruční/střelecké zbraně.
- [x] Oprava 1.2: detail bestie na celou obrazovku se statistikami, kalkulačkou a ovládáním HP bez vertikálního posouvání na desktopu.
- [ ] 2. (odloženo) Obecné informace: složky, poznámky, hledání, potvrzované a vratné AI propojení.
- [ ] 3. Zbraně a zbroje, výbava bestií a zobrazení vypočtených hodnot v boji.
- [ ] 4. Volitelný bonus obratnosti k obraně.
- [ ] 5. Sdílení bestiáře mezi světy s potvrzováním změn.
- [ ] 6. XLS export, hledání a řazení bestiáře.
- [ ] 7. Hromadné procentní navýšení HP za úroveň.
- [ ] 8. Opravit nahrávání map.
- [ ] 9. Atributy, dovednosti, schopnosti a kouzla hrdinů.
- [x] 10. Dokončit zjednodušení ceníku.

## Vrácení zranění
- [x] Bezpečně vrátit poslední útok v aktivním světě včetně HP, XP a zabití.
- [x] Přidat ovládání vrácení do boje a detailu bestie.
- [x] Ověřit běžný, smrtící a plošný útok i ochranu před opakováním.

## Aktuální opravy
- [x] Rozdělit postavy mezi Hlavní svět a Domovinu II a zabránit chybnému ukládání do výchozího světa.
- [x] Obnovit univerzála v iniciativě bez změny uživatelských rolí.
- [x] Odstranit tokeny Kouzlo a Jiný.
- [x] Oddělit iniciativu od samostatných karet bestií se statistikami.
- [x] Ověřit rozdělení světů a ovládání boje.

- [x] Prozkoumat současné ovládání, data a statistiky.
- [x] Schválit návrh a popsat bezpečný návrat přes historii s databázovou kompatibilitou.
- [x] Implementovat tokeny a kompaktní seznam iniciativy/bestií.
- [x] Doplnit detail, korekce HP, léčení a samostatné kopie.
- [x] Doplnit potvrzovaný plošný útok bez dvojího zápisu.
- [x] Ověřit statistiky, ukládání, synchronizaci ve druhém okně, mapové HP a menší obrazovky.