const cards =
  `Git|Melyik parancs mutatja a módosított fájlokat?|git status|git push|git init|Commit előtt nézd át, mi változott.
Git|Új ágat készítenél és át is váltanál rá.|git switch -c feature|git switch feature|git add feature|A -c létrehozza az ágat. Próbáld egy tanulóprojektben.
Git|Két ág ugyanazt a sort másképp írta át. Mit teszel ütközéskor?|Egyeztetem a változatokat és feloldom az ütközést|Törlöm a teljes projektet|Ismétlem a push parancsot|A jelölők eltávolítása után ellenőrizd az eredményt, majd git add és a művelet folytatása következik.
NestJS|Mi fogadja a HTTP-kérést?|Controller|DTO|Module|A controller rendeli az útvonalat egy metódushoz.
NestJS|Hova tennéd a több végpontról használt fedezetvizsgálatot?|Service|URL|HTTP fejléc|A service üzleti szabályokat fog össze, így külön tesztelhető.
NestJS|A controller konstruktorában kért service nem érhető el. Mit vizsgálsz?|A modul providers és imports beállításait|A válasz JSON sorrendjét|Az ügyfél nevét|A függőséginjektálás a modulban elérhető példányt adja át. Másik modulból export és import kellhet.
Jest|Hogyan hasonlítasz össze két külön objektumot tartalom alapján?|toEqual|toBe|toThrow|A toBe objektumoknál azonos referenciát vár.
Jest|Mit használj a valódi SMS-küldő helyett egységtesztben?|Mock függvényt|Éles telefonszámot|Új adatbázist|A jest.fn() rögzíti a hívásokat. Ellenőrizd a hívások számát is.
Jest|Melyik teszt várja meg a Promise eredményét?|await expect(p).resolves.toBe(5)|expect(p).toBe(5)|expect(5).toBe(5)|Az async tesztnek meg kell várnia vagy vissza kell adnia az ellenőrzés Promise-át.
Postman|Hol állítod a kérés típusát GET-ről POST-ra?|Method|Headers|Response|Az URL melletti metódusválasztó határozza meg a műveletet.
Postman|A /payments?amount=10 kérésben hova tartozik az amount?|Params|Auth|Cookies|A query paraméter az URL része. Próbáld ki 0 és 10 értékkel.
Postman|JSON-t vár a szerver. Milyen Content-Type illik hozzá?|application/json|text/html|image/png|A Body alatt válassz raw JSON-t és ellenőrizd a fejlécet.
JSON|Melyik szabályos JSON?|{"id":"A"}|{id:"A"}|{'id':'A'}|A kulcsokat és szövegértékeket dupla idézőjel határolja.
JSON|Hogyan lesz szövegből JavaScript-érték?|JSON.parse|JSON.stringify|Array.map|A sérült JSON feldolgozása kivételt dobhat.
JSON|Mi lesz a JSON.stringify({a:undefined,b:null}) eredménye?|{"b":null}|{}|{"a":null,"b":null}|Az undefined objektummező kimarad, a null megmarad.
Hibakezelés|Melyik blokk fogja el a try kivételét?|catch|finally|return|A catch ágban döntesz a hiba kezeléséről.
Hibakezelés|Hova kerülhet az erőforrás felszabadítása siker és hiba esetén?|finally|Csak a sikeres return után|A változó nevébe|A finally visszatéréskor is lefut.
Hibakezelés|Hogyan fogod el helyben a read() elutasított Promise-át?|try { await read() } catch(e) {}|try { read() } catch(e) {}|if (read()) {}|Az await a helyi try blokkban teszi kezelhetővé az elutasítást.
Naplózás|Mivel kötöd össze egy kérés naplósorait?|requestId|Jelszó|Portszám|A kérésazonosító végigkíséri a műveletet.
Naplózás|Mit hagysz ki a hibajegyből?|Bearer token|Hibakód|Időpont|A token hozzáférést adhat, ezért maszkolni kell.
Naplózás|SENT van, RECEIVED nincs. Mit néznél meg először?|Topic, fogyasztó állapota és lag|Betűtípus|SQL rendezés|Az esemény id-ját keresd mindkét szolgáltatásban.
Környezet|Honnan olvasható Node-ban a PORT változó?|process.env.PORT|req.portFile|console.PORT|A környezeti változók értéke általában szöveg.
Környezet|Hova kerüljön a fejlesztői titok?|Gitből kizárt helyi konfigurációba|Publikus README-be|Kliensoldali kódba|A .env.example csak helykitöltőket tartalmazzon.
Környezet|Melyik adatbázist választod önálló íráspróbához?|Saját helyi tesztadatbázist|Éles környezetet|Ismeretlen csatlakozást|Indítás előtt ellenőrizd a hostot és az adatbázis nevét.
Tranzakció|Mivel nyitod a PostgreSQL tranzakciót?|BEGIN|COMMIT|ORDER BY|A kapcsolódó írások ugyanazon kapcsolaton fussanak.
Tranzakció|Hogyan véglegesíted a sikeres módosításokat?|COMMIT|ROLLBACK|SELECT|A véglegesítés előtt ellenőrizd mindkét számla frissítését.
Tranzakció|Terhelés sikerült, jóváírás hibás. Mi kell a nyitott tranzakcióban?|ROLLBACK|COMMIT|Újabb terhelés|A visszagörgetés a tranzakcióban végzett terhelést is visszavonja.
REST|Hogyan kérsz le egy számlát?|GET /accounts/A|DELETE /accounts/A|POST /logout|Az azonosító az útvonal része.
REST|Melyik illik részleges módosításhoz?|PATCH|GET|HEAD|A PUT általában a teljes reprezentáció cseréjére szolgál.
REST|A bank 202-t adott. Biztosan kiment az SMS?|Nem, a kérés elfogadott|Igen, kétszer|Igen, biztosan|A háttérfeldolgozás később fejeződhet be.
GraphQL|Melyik művelet olvas adatot?|query|mutation|commit|A mezőlista írja le a kívánt válasz alakját.
GraphQL|Mit jelent az ID! típus?|Nem lehet null|Mindig egész szám|Üres lista|A felkiáltójel a null értéket zárja ki.
GraphQL|Lehet data és errors egyszerre?|Igen, részleges eredménynél|Soha|Csak SQL-ben|Az errors.path segít azonosítani a hibás mezőt.
Kafka|Ki ír a topicba?|Producer|Consumer group|Offset|A producer küldi az eseményt a brokernek.
Kafka|A következő mentett pozíció 7, a napló vége 12. Mennyi a lag?|5|6|19|A két pozíció különbségét számold.
Kafka|Mentés előtt leállt a fogyasztó. Mi történhet?|Újra megkapja a rekordot|A topic törlődik|Leáll a bank|Az ismételt feldolgozás miatt hasznos az eseményazonosító.
Docker|Mi a futó példány neve?|Konténer|Image|Dockerfile|Az image alapján indul a konténer.
Docker|A bank konténerből melyik a broker címe a duo laborban?|kafka:9092|localhost:9092|localhost:3210|A Compose szolgáltatásneve belső gépnév.
Docker|COPY után módosult a forrás. Mi frissíti a bankot?|docker compose up -d --build bank|docker compose logs bank|docker compose stop bank|Az új kép elkészítéséhez ismételt build szükséges.
SOAP|Milyen formátumú a SOAP üzenet?|XML|CSV|JSON|Az Envelope fogja össze az üzenetet.
SOAP|Hol van a művelet?|Body|xmlns|HTTP státuszkód|A Body tartalmazza a kérést vagy választ.
SOAP|Mi jelöl SOAP hibát?|Fault|ID!|Offset|SOAP 1.1-ben olvasd el a faultcode és faultstring elemeket.
Kimenet|console.log(2 + "3")|"23"|5|NaN|A szöveg miatt összefűzés történik.
Kimenet|console.log([1,2,3].find(n => n > 1))|2|3|[2,3]|Az első találatnál megáll a keresés.
Kimenet|console.log([0,2,4].filter(Boolean))|[2,4]|[0,2,4]|2|A nulla hamisnak számít.
Kimenet|console.log([2,3].reduce((a,b)=>a+b,10))|15|5|16|A kezdeti 10-hez előbb 2, majd 3 adódik.
Kimenet|console.log(null ?? 0)|0|null|undefined|A null miatt a jobb oldal értéke érvényesül.
Kimenet|console.log("A"); setTimeout(()=>console.log("B"),0); Promise.resolve().then(()=>console.log("C")); console.log("D")|A D C B|A B C D|A C D B|A és D azonnal fut. A Promise folytatása a timer előtt következik.`
    .split("\n")
    .map((line) => line.split("|"));
const english = `fetch|adatokat lekérni|Fetch the account by ID.
payload|az elküldött adattartalom|Check the event payload.
endpoint|API-végpont|Call the payments endpoint.
dependency|függőség|Install the missing dependency.
repository|kódtároló|Clone the repository.
deprecated|elavult, kerülendő|This method is deprecated.
request timeout|a kérés időtúllépése|Investigate the request timeout.
code review|kódellenőrzés|Ask for a code review.
retry|újrapróbálkozás|Retry the failed request.
rollback|visszagörgetés|The rollback restored the balance.
duplicate|ismétlődő példány|Ignore duplicate events.
insufficient funds|nincs elég fedezet|Reject the transfer due to insufficient funds.`
  .split("\n")
  .map((line) => line.split("|"));
english.forEach(([term, answer, example], i) =>
  cards.push([
    "Angol",
    term + " • " + example,
    answer,
    english[(i + 2) % english.length][1],
    english[(i + 5) % english.length][1],
    term + " = " + answer,
  ]),
);
cards.forEach(([topic, question, answer, b, c, why]) =>
  task(
    "Kvíz · " + topic,
    question,
    question,
    "Válaszd ki a helyes választ, majd ellenőrizd.",
    "",
    answer,
    [[null, answer]],
    "Gondold végig egy banki példán.",
    why,
    "choice",
  ),
);
tasks
  .filter((t) => t.kind === "choice")
  .forEach((t, i) => {
    t.options = cards[i].slice(2, 5);
    for (let n = 2; n > 0; n--) {
      const j = Math.floor(Math.random() * (n + 1));
      [t.options[n], t.options[j]] = [t.options[j], t.options[n]];
    }
  });
