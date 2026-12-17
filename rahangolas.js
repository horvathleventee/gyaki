const escapeCode = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const block = (text) => "<pre>" + escapeCode(text) + "</pre>";
const first = `
<p>Ma két számla egyenlegét kéred le. Képzeld el, hogy egy kolléga már megírta a számlakeresőt. Te egy olyan függvényt írsz, ami kétszer használja ezt a keresőt, majd együtt visszaadja a két választ. Az adatbázist most a teszt helyettesíti.</p>
<h2>1. Mit csinál egy függvény?</h2>
${block("function dupla(x) {\n  const eredmeny = x * 2;\n  return eredmeny;\n}\nconst penz = dupla(5);\nconsole.log(penz); // 10")}
<p>A <code>function</code> létrehoz egy névvel ellátott műveletet. A <code>dupla(5)</code> meghívja, így az x helyén 5 lesz. A <code>const</code> nevet ad az értéknek. A <code>return</code> visszaadja az értéket a hívónak és befejezi a függvényt. A console.log csak kiírja, amit kapott.</p>
<details><summary>Próbáld fejben · Mennyi a dupla(dupla(3))?</summary>Először a belső hívás fut le. Háromból hat lesz, majd a külső hívás hatból tizenkettőt csinál.</details>
<h2>2. Honnan jön a read?</h2>
<p>Függvényt is át lehet adni egy másik függvénynek. Figyeld meg a zárójeleket!</p>
${block("function hasznal(muvelet) {\n  return muvelet(4);\n}\nconsole.log(hasznal(dupla)); // 8")}
<p>A <code>dupla</code> maga a függvény. A <code>dupla(4)</code> már a hívása. A hasznal belsejében a muvelet névvel éred el azt, amit kívülről kaptál. Pont így adja át a teszt a keresőt a pair függvénynek. Bent a neve <b>read</b>. Ezt készen kapod.</p>
${block("export async function pair(\n  read: (id: string) => Promise<number>,\n): Promise<number[]> {\n  // Ide kerül a te kódod.\n}")}
<ul><li><b>export</b> teszi lehetővé, hogy a teszt betöltse a függvényedet.</li><li><b>async</b> esetén a hívó egy Promise-t kap. Ez egy később teljesülő vagy hibával végződő műveletet képvisel.</li><li><b>read: (id: string) ⇒ Promise&lt;number&gt;</b> a paraméter típusa. A read egy szöveget vár, például "ACC-001". Siker esetén egy számot fogsz kapni.</li><li><b>number[]</b> számokból álló tömb, például [150000, 50000]. A pair eredménye egy ilyen tömb lesz, amint elkészül.</li></ul>
<h2>3. Először csak egy számla</h2>
${block('const keres = read("ACC-001");\nconst egyenleg = await keres;\nreturn [egyenleg];')}
<p>Az első sor elindítja a lekérést. A második megvárja az értéket. A harmadik egyetlen elemet tesz egy tömbbe. Ezt kipróbálhatod a throw sor helyén. A teszt még hiányolni fogja az ACC-002 hívást. Ez a következő lépés.</p>
<h2>4. Mikor induljon a második?</h2>
<p>A második számla lekéréséhez már tudod az azonosítót. Mi történik, ha az első kérés 800 ms, a második 200 ms? Próbáld ki mindkét gombot. A bemutató helyben fut, és a tényleges sorrendet írja ki.</p>
<section><button id="serial">Egymás után</button> <button id="parallel">Egyszerre indítva</button><pre id="timeline" aria-live="polite">Válassz futtatási módot.</pre></section>
<p>A gyorsabb második válasz hamarabb érkezhet meg. A Promise.all a neki átadott tömb sorrendjében adja vissza az értékeket. Nézd meg ugyanezt két termék árával.</p>
${block('async function arak(ar) {\n  const alma = ar("alma");\n  const korte = ar("körte");\n  const lista = await Promise.all([alma, korte]);\n  return lista;\n}')}
<p>Az első két sorban nincs await, mindkét kérés elindul. Az await csak a közös eredménynél jön. Ha az egyik kérés hibát jelez, az await is hibát dob. A teszt ezt várja, ezért most ne adj vissza üres tömböt hiba esetén.</p>
<h2>5. Most írd át a példát számlákra</h2>
<p>Nyisd meg a <b>feladat/01.ts</b> fájlt. A függvény fejlécét és a kapcsos zárójeleket hagyd meg. Csak a <code>throw new Error(...)</code> sort cseréld le. A három pontok helyére írj saját kódot.</p>
${block('const elso = read("ACC-001");\nconst masodik = ...;\nconst lista = await Promise.all([..., ...]);\nreturn lista;')}
<details><summary>Mit írjak a három pontokhoz?</summary>A második sorban hívd meg a read függvényt az "ACC-002" szöveggel. A szögletes zárójelek közé az elso és masodik változók nevét írd, vesszővel elválasztva, idézőjel nélkül.</details>
<h2>6. Így ellenőrizd</h2>
<p>Ments Ctrl+S-sel. A VS Code termináljába írd ezt a két sort. A TypeScript-kód a fájlban marad.</p>
${block('Set-Location "D:\\bank gyakorló\\gyaki"\nnpm.cmd test -- 1')}
<p><b>PASS</b> esetén készen vagy. A teszt azonnal ellenőrzi a két hívást, majd az eredményt és a hibát. Az időmérés külön szorgalmi feladat, a fenti gombokkal már kipróbáltad.</p>
<details><summary>FAIL · Hogyan olvasd a hibát?</summary><ul><li>Expected az elvárt, Received a tényleges eredmény. Üres híváslistánál nézd meg, mentetted-e a fájlt, és bent maradt-e a throw.</li><li>Ha csak ACC-001 látszik, valószínűleg már az első hívásnál várakozol.</li><li>Ha Promise[] szerepel a típushibában, két befejezetlen kérést adtál vissza. Várd meg a Promise.all eredményét.</li><li>A read is not defined hiba esetén nézd meg, hogy a kód a pair kapcsos zárójelei közé került-e.</li></ul></details>`;
function wireDemo() {
  async function run(together) {
    const buttons = [$("serial"), $("parallel")],
      output = $("timeline");
    buttons.forEach((b) => (b.disabled = true));
    output.textContent = "";
    const start = performance.now();
    const log = (s) =>
      (output.textContent +=
        Math.round(performance.now() - start) + " ms  " + s + "\n");
    async function read(id) {
      log(id + " indul");
      const slow = id === "ACC-001";
      await new Promise((resolve) => setTimeout(resolve, slow ? 800 : 200));
      log(id + " kész");
      return slow ? 150000 : 50000;
    }
    const values = together
      ? await Promise.all([read("ACC-001"), read("ACC-002")])
      : [await read("ACC-001"), await read("ACC-002")];
    log("Eredmény: [" + values.join(", ") + "]");
    buttons.forEach((b) => (b.disabled = false));
  }
  $("serial").onclick = () => run(false);
  $("parallel").onclick = () => run(true);
}
const prep = [
  [
    "Hogyan döntöd el, hogy egy érték szám-e?",
    "Az unknown azt jelzi, hogy még semmit sem tudunk az értékről. A 3 és a '3' hasonlóan jelenik meg, de csak az elsővel akarunk számolni. A typeof megmondja a típust. A === azonos típust és értéket kér. Az && balról jobbra halad, és az első hamis résznél megáll.",
    "function nap(x: unknown): x is number {\n  return typeof x === 'number'\n    && Number.isInteger(x)\n    && x >= 1 && x <= 31;\n}",
    "Melyik feltételnél akad el a '2', a 2.5 és a 32?",
    "Sorban a típusnál, az egész szám vizsgálatánál és a felső határnál. Az x is number a TypeScriptnek jelzi, hogy siker esetén számként használhatja az x-et.",
    "Tartsd meg az amount fejlécét. Az x helyén nálad n van. A négy feltételt egyetlen return után kösd össze. Az alsó és felső határt is engedd meg. A külön DTO csak szorgalmi, a description? opcionális mezőt jelent.",
  ],
  [
    "Hogyan olvass egy táblát?",
    "Képzelj el egy táblázatot két oszloppal. Az accounts az egész táblázat neve. Az id szöveg, a balance szám. SQL-ben az oszlop nevét idézőjel nélkül, a szöveges értéket egyszeres idézőjelben írjuk. A lekérdezés nem változtatja meg a táblát.",
    "id        balance\nACC-001   150000\nACC-002    50000\nACC-003        0\n\nSELECT id FROM accounts\nWHERE balance < 100000\nORDER BY balance ASC;",
    "Melyik két azonosító jelenik meg és milyen sorrendben?",
    "ACC-003, majd ACC-002. A WHERE két sort hagyott meg, az ASC növekvően rendezett. A SELECT miatt csak az id látszik.",
    "A 03.sql fájlban cseréld le a SELECT 1; sort. Kezdd a SELECT id, balance FROM accounts; sorral. Futtasd az npm.cmd run sql -- 3 parancsot. A pontosvessző elé építsd be előbb a szűrést, majd a rendezést. A DESC csökkenő sorrendet kér.",
  ],
  [
    "Hogyan keresel egy szó részletére?",
    "Az egyenlőség teljes egyezést vár. A LIKE minta azt is megadhatja, mi lehet a keresett rész előtt és után. A százalékjel üres szöveget is helyettesíthet. Az ILIKE akkor is működik, ha a tárolt szó nagybetűvel kezdődik.",
    "-- Kávé, Kávézó és Jeges kávé is találat\nSELECT id, description FROM transfers\nWHERE description ILIKE '%kávé%';",
    "Mi változik, ha az első százalékjelet elveszed?",
    "A szövegnek a keresett szóval kell kezdődnie. A Jeges kávé kiesik. A NULL közlemény egyik mintára sem ad találatot.",
    "A 04.sql fájlban először nézd meg az összes közleményt. Ezután szűrj a kért szóra, végül csak az id maradjon a SELECT után. ORDER BY id ASC rendezi az eredményt. A külön időablakos feladatot utána próbáld ki, a teszt egyetlen lekérdezést vár.",
  ],
  [
    "Hogyan találod meg a kért objektumot?",
    "Egy objektum névvel ellátott mezőket tárol. A sor.id a sor azonosítója. A rows tömb több ilyen sort tartalmaz. A find minden elemnél megkérdezi a nyíl után írt feltételt, majd az első találattal leáll. Ha nincs találat, undefined az eredmény.",
    "const lista = [{ id: 'A' }, { id: 'B' }];\nconst talalat = lista.find(sor => sor.id === 'B');\nif (talalat) {\n  console.log(talalat.id);\n} else {\n  console.log('Hiányzik');\n}",
    "Mit ír ki a példa, ha B helyett C-t keresel?",
    "Hiányzik. Az if az undefined értéket hamisnak veszi. A teljes találat a { id: 'B' } objektum, a talalat.id csak a 'B' szöveg.",
    "A lookup már megkapja a rows tömböt és az id változót. A find feltételében a sor.id értékét az id változóval hasonlítsd össze. Írj két return ágat. A válasz objektuma kapjon status és body mezőt. A teszt közvetlenül hívja a függvényt, még nem kell szervert indítani.",
  ],
  [
    "Hogyan írsz szabályt egy osztályban?",
    "Az osztály összetartozó adatokat és függvényeket fog össze. A benne lévő függvényt metódusnak nevezzük. A new létrehoz egy példányt. A throw leállítja a futást és hibát jelez a hívónak. A || jelentése vagy, a ! megfordítja az igaz és hamis értéket.",
    "class Keszlet {\n  kivesz(db: number, kert: number) {\n    if (kert <= 0 || kert > db) throw Error('Hibás darabszám');\n    return db - kert;\n  }\n}\nconst bolt = new Keszlet();\nconsole.log(bolt.kivesz(5, 2));",
    "Mi történik 5 és 5, majd 5 és 6 esetén?",
    "Először nulla marad. A második esetben a függvény hibát dob. A >= túl szigorú lenne.",
    "Csak a debit törzsét módosítsd. A db szerepét a balance, a kert szerepét az n kapja. Egészítsd ki az elutasítást a !Number.isInteger(n) feltétellel. A NestJS dekorátorokat már előkészítettem, az osztályt önmagában is tesztelheted.",
  ],
  [
    "Hogyan épül fel egy GraphQL szöveg?",
    "A külső művelet neve a saját címkéd. A belső mező nevét és argumentumát a szerver sémája szabja meg. A kapcsos zárójelek közé azokat a mezőket írod, amelyeket látni szeretnél. A dollárjeles név változót jelöl.",
    'query Find($code: ID!) {\n  product(id: $code) {\n    id\n    price\n  }\n}\n\n# Külön változóobjektum: {"code":"A"}',
    "Melyik az argumentum neve és melyik a változó a product(id: $code) részben?",
    "Az id a szerver által várt argumentum. A $code a kliens változója. A JSON kulcsában már nincs dollárjel.",
    "A 07.ts egy szöveget adjon vissza. Írj return után idézőjelek közé egy egysoros queryt. A Find helyére Get, a product helyére account kerül. A változó mindkét előfordulását cseréld ki. A változóobjektumot a teszt adja át, ne tedd a szövegbe.",
  ],
  [
    "Hogyan találod meg a választ két fájlban?",
    "Az XML nyitó és záró címkékkel jelöli az adatokat. Az s: vagy b: előtag azt jelöli, melyik névtérhez tartozik egy név. A Body első gyereke itt a hívott művelet. A Docker ports sorában a három rész a gép címe, a gép portja és a konténer portja.",
    "<s:Body>\n  <b:GetCard><b:id>C-9</b:id></b:GetCard>\n</s:Body>\n\nports: ['127.0.0.1:8081:80']",
    "Mi a művelet, mi az azonosító és melyik portot írod a böngészőbe?",
    "GetCard, C-9 és 8081. A 80 belül érvényes.",
    "Nyisd meg a pelda.xml fájlt, majd a compose.yaml db részét. A 08.ts szögletes zárójelei közé négy idézőjeles szöveget írj vesszőkkel elválasztva. A portot is szövegként add meg. Ehhez a fájlolvasási feladathoz még nem kell a Docker.",
  ],
  [
    "Hogyan lesz egy objektumból üzenet?",
    "A producer egy megnevezett topicba ír. Az alkalmazásban objektumokkal dolgozol, a Kafka rekord értékét itt szövegként küldjük. A JSON.stringify megőrzi a mezőket egy JSON szövegben. A key külön mező, a kapcsolódó rekordok csoportosítását segíti.",
    "const e = { eventId: 'E7', orderId: 'R2' };\nconst r = { key: e.orderId, value: JSON.stringify(e) };\nconsole.log(r.key);          // R2\nconsole.log(typeof r.value); // string",
    "Mi veszne el, ha csak az e.orderId-t alakítanád át JSON-ná?",
    "Az eventId és az objektum szerkezete. A fogyasztó nem tudná azonosítani az ismétlődést.",
    "A 09.ts függvénye egyetlen event paramétert kap. A példában e helyére event, orderId helyére transferId kerül. A teljes rekordot add vissza. A tényleges küldést később a producer.send végzi, a teszt most a rekordot nézi.",
  ],
  [
    "Hogyan olvasod vissza a bájtokat?",
    "A Buffer bájtokat tartalmaz. A toString szöveggé alakítja, a JSON.parse ebből JavaScript-értéket készít. A sérült JSON hibát dob, amit a catch kezel. Az érvényes JSON is lehet hiányos vagy akár null.",
    "function nev(v: Buffer | null) {\n  if (v === null) return null;\n  try {\n    const adat = JSON.parse(v.toString());\n    if (typeof adat?.name !== 'string') return null;\n    if (adat.name.trim() === '') return null;\n    return adat;\n  } catch {\n    return null;\n  }\n}",
    "Mire jó a ?. és a trim()?",
    "Az első null esetén is biztonságos mezőolvasást tesz lehetővé. A trim levágja a szélső szóközöket, így a csupa szóköz üres lesz.",
    "A 10.ts bemenete value. Alkalmazd a name vizsgálatait az eventId és a transferId mezőre is. Csak akkor add vissza a teljes objektumot, ha mindkettő átment.",
  ],
  [
    "Hogyan adsz össze páronkénti különbségeket?",
    "A [number, number] két számból álló pár. A végén a [] azt jelenti, hogy sok ilyen pár érkezik. A for…of sorban kiemeli őket. A let változó értékét minden körben frissítheted. A mentett pozíció már a következő rekord helye.",
    "const polcok = [[8, 3], [4, 2]];\nlet maradt = 0;\nfor (const [osszes, elvitt] of polcok) {\n  maradt += osszes - elvitt;\n}\nconsole.log(maradt); // 7",
    "Mennyi a lemaradás, ha a vég 9, a mentett pozíció 7?",
    "A 7-es és 8-as pozíció olvasatlan, tehát kettő. A 9-es a következő írás helye.",
    "Használd az offsets tömböt. Indulj nulláról, minden párnál add hozzá a különbséget. A return a ciklus után álljon. Üres bemenetnél így automatikusan nullát kapsz. A megoldókulcs rövidebb reduce változata ugyanígy számol.",
  ],
  [
    "Hogyan használd újra a korábbi kódodat?",
    "Az import elérhetővé tesz egy másik fájlban exportált függvényt vagy osztályt. A 12.ts már tartalmazza a szükséges importokat. A from és to azonosítók. Az a és b a két egyenleg, az n az átadandó összeg.",
    "// A 02 és 06 napi megoldás után\nconst jo = amount(30);\nconst konyv = new Ledger();\nconst marad = konyv.debit(100, 30);\nconsole.log(jo, marad); // true 70",
    "Ha a küldőnek 100, a fogadónak 20 forintja volt, mi lesz 30 forint átadása után?",
    "70 és 50. Összesen előtte és utána is 120. Az azonos számlákra vonatkozó tiltást külön ellenőrizd az id-k alapján.",
    "Először futtasd a 2. és 6. saját tesztet. Ha a két azonosító azonos vagy az amount hamisat ad, dobj hibát. A debit metódusra bízd a fedezetet. Készíts tömböt az új egyenlegekből a küldővel az első helyen. Az adatbázisba írást a labor végzi.",
  ],
  [
    "Hogyan adod át a feldolgozást egy másik függvénynek?",
    "A save az első napi read mintájára kívülről kapott függvény. A bemenete az ellenőrzött esemény, a válasza egy később érkező logikai érték. A false itt szabályos eredmény lehet. A mentés közbeni kivétel más eset.",
    "async function tovabbit(szoveg: string, kuld: (s: string) => Promise<boolean>) {\n  if (szoveg === '') return false;\n  const siker = await kuld(szoveg);\n  return siker;\n}",
    "Miért lenne baj, ha a kuld után mindig true értéket adnál vissza?",
    "A hívó sikernek látná a false eredményt is. Ha a hívást nem várod meg és nem adod vissza, akár túl korán késznek is jelezheted a munkát.",
    "A decode(value) eredményét tedd változóba. Ha null, térj vissza false értékkel. Máskor ezt az objektumot add a save függvénynek, majd add vissza a mentés eredményét. A hibát most hagyd továbbmenni. A 10. napi teszt már legyen zöld.",
  ],
  [
    "Hogyan véd egy egyedi kulcs a duplázástól?",
    "Az INSERT INTO után kerül a céltábla és az oszlopok listája. A VALUES a hozzájuk tartozó értékeket ugyanabban a sorrendben adja meg. A $1 és $2 a programból külön érkező paraméterek helye. Idézőjel nélkül írd őket.",
    "INSERT INTO tickets (ticket_id, title)\nVALUES ($1, $2)\nON CONFLICT (ticket_id) DO NOTHING;\n\n-- Első hívás: ['A', 'Első']\n-- Második hívás: ['A', 'Második']",
    "Mi lesz az A jegy címe a második hívás után, ha a ticket_id elsődleges kulcs?",
    "Első marad. A második beszúrás ugyanazt a kulcsot használná, így kimarad.",
    "A notify.sql fájlban keresd meg a PRIMARY KEY jelölést. A 14.sql fájlban cseréld a teljes SELECT sort egyetlen INSERT utasításra. A fenti minta tábláját és oszlopait igazítsd az értesítésekhez. Az npm.cmd test -- 14 behelyettesíti a paramétereket.",
  ],
  [
    "Hogyan döntsd el, hol állt meg a folyamat?",
    "A három boolean egy-egy igen vagy nem választ jelent. A booked a könyvelés, a published a publikálás, a saved az értesítés mentése. A korai return után a későbbi sorok már nem futnak le, így az első hiányzó lépés dönt.",
    "function csomag(feladva: boolean, atveve: boolean) {\n  if (!feladva) return 'RAKTÁR';\n  if (!atveve) return 'FUTÁR';\n  return 'KÉSZ';\n}",
    "Melyik ághoz jutsz, ha mindkét érték false?",
    "A RAKTÁR ághoz. A második vizsgálat már nem fut le.",
    "Írj három if sort a folyamat sorrendjében. A ! jel azt kérdezi, hogy hiányzik-e a lépés. Mindegyiknél a kért nagybetűs szöveget add vissza. Ha mindhárom rendben van, a legutolsó sorban jöhet az OK. Ezután a LABOR.md feladataiban valódi bizonyítékokkal töltsd ki a három állapotot.",
  ],
];
function warmup(n) {
  if (n === 1) return first;
  const [title, info, code, question, answer, steps] = prep[n - 2];
  return (
    "<h2>" +
    title +
    "</h2><p>" +
    info +
    "</p><small>Kidolgozott példa</small>" +
    block(code) +
    "<details><summary>Próbáld fejben · " +
    question +
    "</summary><p>" +
    answer +
    "</p></details><section><b>Hogyan kezdj neki?</b><p>" +
    steps +
    "</p></section>"
  );
}

