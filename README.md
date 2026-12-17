# MiniBank • indulás

**[Teljes projekt letöltése ZIP-ben](https://github.com/horvathleventee/gyaki/archive/refs/heads/main.zip)** · [TypeScript online](https://gyaki.vercel.app/typescript) · [Online feladattár](https://gyaki.vercel.app/practice)

A nyilvános ZIP-hez nem kell GitHub-fiók vagy Git. Csomagold ki az egészet, majd nyisd meg a **gyaki-main/ts-lab/index.html** fájlt. A 30 TypeScript-feladat és a fordító offline működik. A teljes ts-lab mappát tartsd együtt. A többi helyi backend- és Docker-labor külön telepítést igényel.

Az első hat feladattal kezdj. A TypeScript-mentés a saját böngésződben marad, gépváltáshoz a Használat céges gépen és offline részben ments JSON-fájlba. A fájlt a másik gépen ugyanott töltheted be.

Fejlesztéshez a gyökérben az npm ci után a node ts-lab/bundle.cjs újraépíti a mellékelt TypeScript-fordítót, a node ts-lab/check.cjs ellenőrzi a példákat.

A webes tananyag buildje a `node build-web.cjs` paranccsal készül a web-dist könyvtárba. Vercelen a vercel.json vezérli a telepítést. Az online HTTP-labor szimuláció, a jegyzetek és a haladás böngészőnként külön tárolódnak. A valódi Node.js és Docker labor helyben vagy Codespacesben indítható. A tároló nyilvános, csak fiktív adatot tölts fel.

**[Laptopos indítás és mentés](LAPTOP.md)** · [Meglévő Codespace megnyitása](https://github.com/codespaces) · [Első indítás](https://codespaces.new/horvathleventee/gyaki)

Nyisd meg a START.html fájlt dupla kattintással. A tanfolyam internet nélkül is olvasható. A jegyzeteket és a kézzel jelölt haladást a böngésző helyben tárolja. Ugyanabból a mappából, ugyanazzal a böngészőprofillal nyisd meg. Privát ablakban vagy böngészőadatok törlésekor elveszhetnek. A fontos jegyzeteket másold át a NAPLO.md fájlba.

## Első alkalom

1. VS Code → File → Open Folder → gyaki. A Terminal → New Terminal menüben nyiss PowerShellt.
2. Ha máshonnan indulsz, lépj be a mappába. Minden parancsot innen futtass.

```powershell
Set-Location 'D:\bank gyakorló\gyaki'
node -v
npm.cmd run pelda -- 1
npm.cmd test -- 1
```

3. Az első feladat már meg van oldva. A feladat/01.ts fájlban nézd meg a megoldást. Ne nevezd át a függvényt. Ctrl+S után próbáld újra a tesztet.
4. A PASS után mondd el saját szavaiddal a megoldást. Nézd meg a megoldas/01.ts fájlt, majd a nyitóoldalon jelöld késznek a napot.
5. Új gépen Node.js és npm kell, a csomagokat az npm.cmd ci telepíti. Ezen a gépen a telepítés megtörtént Node 26 alatt. A Jest kísérleti VM Modules figyelmeztetése mellett a teszteredmény érvényes.

## Napi munkamenet

10 perc ismétlés, 20 perc elmélet és példa, 45–60 perc kódolás, 15 perc teszt és jegyzet. A 15 napot három hétre, ötös blokkokban oszd el. Ha valami elakad, másold be a hibát, a feladat számát és a saját próbád, és kérj először csak tippet.

| Parancs | Eredmény |
|---|---|
| npm.cmd run pelda -- 5 | Futtatható bemutató a kész kóddal |
| npm.cmd test -- 5 | Az 5. saját feladat tesztje |
| npm.cmd run minta -- 5 | A kész megoldás próbája |
| npm.cmd run sql -- 3 | Saját SQL eredménye, 3. vagy 4. nap |
| npm.cmd test | Mind a 15 saját feladat |
| npm.cmd run minta | Mind a 15 minta |
| npm.cmd run up | Helyi infrastruktúra indítása Docker Desktop mellett |
| npm.cmd run proba | Két mintaszolgáltatás automatikus próbája szabad 3001 és 3002 porton |
| npm.cmd run stop | A labor konténereinek leállítása |

Az ellenőrző fordítja a TypeScript fájlokat, ezért másik fájl szintaktikai hibája is megállíthatja. Az első hibás fájl nevét keresd. A 12. nap a 2. és 6., a 13. nap a 10. megoldására épül. A 8. nap válaszai szövegek. A 14. nap SQL-jét a teszt látja el paraméterekkel. Az automata csak a kódfeladatot pontozza. A többi feladatot és a kérdéseket magad ellenőrzöd.

## Mi hol van?

- START.html – 15 magyar lecke, kérdések, tippek és haladás.
- feladat – a saját munkád. A dist újragenerált könyvtár.
- megoldas – kész kód és PLUSZ.md az extra feladatokhoz.
- LABOR.md – két Node.js folyamat, Kafka, PostgreSQL, REST, GraphQL és négy hibajegy.
- labor – előre megírt NestJS keret. A saját változat a feladat könyvtárból tölti be az általad írt üzleti szabályokat. A demo változat a mintákat használja.
- nap.test.cjs – pontos bemenetek és elvárt eredmények.
- NAPLO.md – menthető jegyzet és hibajegysablon.

Ez helyi tanlabor fiktív adatokkal. A portok csak a saját gépedre vannak kötve. Nincs valódi pénzmozgás, SMS, hitelesítés vagy éles banki integráció. A REST POST újrahívása új átutalás. A könyvelés és az eseményküldés között hibalehetőség maradt, ezt a 12. nap tárgyalja.
