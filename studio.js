const el = (id) => document.getElementById(id);
let pos = 0,
  steps = [];
function setup() {
  pos = 0;
  steps = [];
  const nums = el("nums")
    .value.split(",")
    .map((x) => (x.trim() ? Number(x) : NaN));
  if (nums.length > 20 || !nums.every(Number.isFinite)) {
    el("snippet").textContent = "Adj meg 1–20 számot vesszővel elválasztva.";
    return draw();
  }
  const op = el("op").value;
  const expr = {
    for: "let sum = 0;\nfor (const n of a) sum += n;",
    find: "a.find(n => n >= 20)",
    map: "a.map(n => n * 2)",
    filter: "a.filter(n => n >= 20)",
    reduce: "a.reduce((sum,n) => sum + n, 0)",
    "async/await":
      "async function run(){\n  console.log('A');\n  const n = await Promise.resolve(a[0]);\n  console.log(n);\n}\nrun();\nconsole.log('B');",
  };
  el("snippet").textContent =
    "const a = " + JSON.stringify(nums) + ";\n" + expr[op];
  const add = (n, value, reason) =>
    steps.push([n, JSON.stringify(value) ?? "undefined", reason]);
  let sum = 0,
    out = [],
    found = false;
  if (op === "async/await") {
    add("run()", ["A"], "A függvény az első await eléréséig azonnal fut.");
    add(
      "await",
      ["A"],
      "A folytatás későbbre kerül, akkor is, ha a Promise már teljesült.",
    );
    add("főprogram", ["A", "B"], "A hívó kód továbbhalad és kiírja a B betűt.");
    add(
      nums[0],
      ["A", "B", nums[0]],
      "A szinkron kód véget ért. Az await után az első számmal folytatódik a függvény.",
    );
  } else {
    for (const n of nums) {
      if (op === "find") {
        found = n >= 20;
        add(
          n,
          found ? n : undefined,
          found
            ? "Az első megfelelő értéknél megállunk."
            : "A szám kisebb 20-nál, folytatjuk a keresést.",
        );
        if (found) break;
      } else if (op === "filter") {
        if (n >= 20) out.push(n);
        add(
          n,
          out,
          n >= 20 ? "Megtartjuk az elemet." : "Kimarad, mert kisebb 20-nál.",
        );
      } else if (op === "map") {
        out.push(n * 2);
        add(n, out, n + " × 2 = " + n * 2 + ". Az új tömb eggyel hosszabb.");
      } else {
        const before = sum;
        sum += n;
        add(
          n,
          sum,
          before +
            " + " +
            n +
            " = " +
            sum +
            ". Ez lesz a következő lépés kezdőértéke.",
        );
      }
    }
    if (op === "find" && !found)
      add("vége", undefined, "Nincs találat, a find eredménye undefined.");
  }
  draw();
}
function draw() {
  el("back").disabled = !pos;
  el("forward").disabled = pos >= steps.length;
  el("reason").textContent = pos
    ? steps[pos - 1][2] + (pos === steps.length ? " Kész." : "")
    : "Indulás előtt · a ciklus és a reduce összege 0, az új tömb üres.";
  el("rows").replaceChildren();
  steps.slice(0, pos).forEach(([n, value], i) => {
    const tr = el("rows").insertRow();
    [i + 1, n, value].forEach((v) => (tr.insertCell().textContent = v));
  });
}
el("forward").onclick = () => {
  pos++;
  draw();
};
el("back").onclick = () => {
  pos--;
  draw();
};
el("reset").onclick = el("nums").oninput = el("op").onchange = setup;
setup();
const project = [
  [
    "Első Node.js program",
    "A sajat mappában nyiss terminált. Készíts index.js fájlt, amely egy A azonosítójú számlát ír ki. A node a megadott fájl utasításait futtatja.",
    "npm.cmd init -y\n// index.js tartalma\nconst account = {id:'A', balance:150};\nconsole.log(account);\n// terminálban\nnode index.js",
    "A konzolban látod az A számlát és a 150-es egyenleget.",
    "package.json",
  ],
  [
    "TypeScript",
    "A sajat mappában hozz létre account.ts fájlt. A típus segít még futtatás előtt észrevenni, ha szöveget adsz meg összegként.",
    "export type Account = {id:string, balance:number};\nconst a: Account = {id:'A',balance:150};\nconsole.log(a);\n// PowerShell a sajat mappában\nnpx.cmd tsc account.ts --skipLibCheck --module commonjs\nnode account.js",
    "Cseréld a 150-et idézőjeles szövegre, nézd meg a fordítási hibát, majd javítsd.",
    "tsconfig.json",
  ],
  [
    "Első REST API",
    "Készíts api.js fájlt. A kérés útvonala alapján szolgáld ki az A számlát vagy adj 404-et. A listen csak a gépedről fogad kérést.",
    "const http=require('node:http');\nhttp.createServer((req,res)=>{\n const ok=req.method==='GET' && req.url==='/accounts/A';\n res.writeHead(ok?200:404,{'Content-Type':'application/json'});\n res.end(JSON.stringify(ok?{id:'A',balance:150}:null));\n}).listen(3200,'127.0.0.1');",
    "node api.js után nyisd meg a http://127.0.0.1:3200/accounts/A címet. B-vel 404 kell. Ctrl+C leállítja.",
    "duo/bank.js",
  ],
  [
    "PostgreSQL Dockerben",
    "A gyökérből indítsd az adatbázist. A compose.yaml a bank.sql segítségével tölti fel az első indításkor. Mostantól a valódi mintában szereplő ACC-001 azonosítót használd.",
    'docker compose up -d --wait db\ndocker compose exec db psql -U postgres -c "SELECT id,balance FROM accounts ORDER BY id;"',
    "Három számlát keress. A meglévő adatbázisban az összegek már eltérhetnek.",
    "compose.yaml",
  ],
  [
    "Adatbázis-kapcsolat",
    "A sajat/db.js fájlban hozz létre egy Pool példányt. Ez a kapcsolatokat újra felhasználja. A megadott adatokat kizárólag a mellékelt helyi laborhoz használd.",
    "const {Pool}=require('pg');\nmodule.exports=new Pool({host:'127.0.0.1',port:55432,user:'postgres',password:'local-demo-only',database:'postgres'});",
    "A sajat mappában futtasd a node -e \"require('./db').query('SELECT 1').then(r=>console.log(r.rows)).finally(()=>require('./db').end())\" parancsot. Egy sort kell látnod.",
    "labor/shared.ts",
  ],
  [
    "Számla keresése",
    "Cseréld le az api.js tartalmát. A $1 helyére a pg külön paraméterként adja át a keresett id-t. Az await megvárja az adatbázist.",
    "const db=require('./db');\nrequire('node:http').createServer(async(req,res)=>{\n const match=req.url.match(/^\\/accounts\\/([A-Za-z0-9-]+)$/);\n if(!match||req.method!=='GET'){res.writeHead(404);return res.end()}\n try { const r=await db.query('SELECT id,balance FROM accounts WHERE id=$1',[match[1]]);\n res.writeHead(r.rows.length?200:404,{'Content-Type':'application/json'});\n res.end(JSON.stringify(r.rows[0]??null)); }\n catch {res.writeHead(500);res.end()}\n}).listen(3200,'127.0.0.1');",
    "Indítsd újra a node api.js folyamatot. Próbáld ki az ACC-001 és ACC-999 azonosítót.",
    "labor/transaction.ts",
  ],
  [
    "Átutalás",
    "Írd meg az átvezetés szabályát a BANK-128 feladatban. Előbb oldd meg a gyökérben a feladat/02.ts és 06.ts fájlokat, mert a move ezekre épül. Ezután a gyökér feladat/12.ts fájljában dolgozz a megadott függvényen. A két egyenleg összege maradjon állandó.",
    "npm.cmd test -- 12",
    "A teszt után a mintában keresd meg a terhelés és jóváírás sorait. A teljes alkalmazásban ugyanaz a kapcsolat kezeli mindkét írást.",
    "megoldas/12.ts",
  ],
  [
    "Hibakezelés",
    "Kövesd a transaction.ts fájlban a Hibás összeg és a hiányzó számla útját. A saját api.js kódodban különítsd el az üres eredményt az adatbázis hibájától.",
    "// A lekérdezés után\nif (!r.rows.length) { res.writeHead(404); return res.end('null'); }\n// A catch ágban\nres.writeHead(500); res.end();",
    "Hibás azonosítónál 404, váratlan szerverhibánál 500 legyen. Az egyszer már lezárt válaszra ne írj újra.",
    "labor/transaction.ts",
  ],
  [
    "GraphQL",
    "A feladat/07.ts fájlban készíts lekérdezést. A resolver a kérés argumentumát kapja meg. A mintában a return sor a TypeScript függvénybe kerül. A GraphQL laborban a második példa változóihoz írd be az ACC-001 értéket.",
    'return "query Get($id: ID!) { account(id: $id) { id balance } }";\n// gyökérből\nnpm.cmd test -- 7',
    "Hagyd el az id mezőt a webes lekérdezésből. A válaszban is tűnjön el.",
    "megoldas/07.ts",
  ],
  [
    "Producer",
    "A gyökérben indítsd a Kafka szolgáltatást. A feladat/09.ts fájlban készíts üzenetet. A kulcs segít az összetartozó rekordokat ugyanarra a partícióra irányítani.",
    "docker compose up -d --wait kafka\nnpm.cmd test -- 9",
    "Hasonlítsd össze a key és value típusát a hivatkozott mintával.",
    "megoldas/09.ts",
  ],
  [
    "Értesítő",
    "A labor/notification.ts alapján kövesd az üzenetet a feliratkozástól az adatbázisig. Keresd meg, mi akadályozza meg a dupla értesítést. Oldd meg a feladat/13.ts és 14.sql fájlokat is. A saját értesítőt külön terminálban indítsd.",
    "npm.cmd run up\nnpm.cmd run notify",
    "Várd meg a fogyasztó csatlakozását. A gyökérből egy másik terminálban indítsd a bankot az npm.cmd run bank paranccsal. A LABOR.md alapján próbáld ki az átutalást, majd mindkét folyamatot állítsd le Ctrl+C-vel.",
    "labor/notification.ts",
  ],
  [
    "Tesztek",
    "A nap.test.cjs 05-ös tesztjébe a meglévő elvárások mellé tegyél két esetet. A saját feladat/05.ts megoldásodat futtasd.",
    "expect(f.lookup([{id:'A'},{id:'B'}],'B')).toEqual({status:200,body:{id:'B'}});\nexpect(f.lookup([{id:'A'}],'X')).toEqual({status:404,body:null});\n// terminálban\nnpm.cmd test -- 5",
    "Mind a második elem, mind a hiányzó azonosító helyesen működjön.",
    "nap.test.cjs",
  ],
  [
    "Dockerizálás",
    "A duo mappában építsd fel a két service-t a külön Docker-labor szerint. Nézd meg, hogyan lesz a Dockerfile-ból két folyamat a command beállítással. Ez külön gyakorlókörnyezet a saját API-d mellett.",
    "docker compose up -d --build --wait\ndocker compose ps\ndocker compose logs bank",
    "Három konténer és READY bank a cél. A duo mappában állítsd le őket a docker compose stop paranccsal.",
    "duo/compose.yaml",
  ],
  [
    "Teljes próba",
    "Menj vissza a gyökérbe. A kész NestJS mintarendszerben a proba egy forintot átvezet és visszautal, majd az ismételt eseményt ellenőrzi. Az előzmények a helyi adatbázisban megmaradnak. A saját 3200-as API-don is olvasd vissza az egyenleget.",
    "npm.cmd run up\nnpm.cmd run proba\nnpm.cmd run stop",
    "Sikeres próba után az egyenlegek visszaállnak. A stop előtt kérdezd le az ACC-001-et a saját API-don. A proba a mintakódot futtatja, a saját függvényeidet az egyes napok tesztjei ellenőrzik.",
    "labor/proba.cjs",
  ],
];
function node(tag, text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
function count() {
  const n = document.querySelectorAll("#days input:checked").length;
  el("counter").textContent = n + " / 14 nap";
  el("done").value = n;
}
project.forEach(([title, brief, code, check, file], i) => {
  const d = node("details", ""),
    answer = node("details", ""),
    link = node("a", "Mintafájl · " + file),
    box = node("input", ""),
    label = node("label", " Kész a nap");
  link.href = "https://github.com/horvathleventee/gyaki/blob/main/" + file;
  box.type = "checkbox";
  const key = "mini.project." + i;
  try {
    box.checked = localStorage.getItem(key) === "1";
  } catch {}
  box.onchange = () => {
    count();
    try {
      localStorage.setItem(key, box.checked ? "1" : "0");
    } catch {}
  };
  label.prepend(box);
  answer.append(node("summary", "Minta és parancsok"), node("pre", code), link);
  d.append(
    node("summary", i + 1 + ". nap · " + title),
    node("p", brief),
    answer,
    node("p", check),
    label,
  );
  el("days").append(d);
});
count();

const notes = [
  [
    "Git",
    "A munkamappa az aktuális fájlokat tartalmazza. A git add a következő commitba szánt változatot jelöli ki. A commit helyi mentés, a push elküldi a távoli ágra.",
    "Saját próbatárolóban módosíts egy README fájlt. Futtasd a git diff, git add README.md, majd git diff --cached parancsot. Az utolsó mutatja, mi kerülne a commitba.",
  ],
  [
    "NestJS",
    "A controller a HTTP-bemenetet fogadja. A service végzi az üzleti műveletet, a module pedig leírja az elérhető függőségeket. A konstruktorban kapott szolgáltatást tesztben helyettesítheted.",
    "A labor/transaction.ts fájlban indulj a @Get dekorátortól, és kövesd az id útját a db.query hívásig. Írd fel, hol keletkezik 404.",
  ],
  [
    "Jest",
    "Előbb készíts bemenetet, hívd meg a függvényt, végül ellenőrizd a kimenetet. A toEqual objektumok tartalmát vizsgálja. A jest.fn() megjegyzi a hívásokat.",
    "Írj tesztet a nulla egyenlegre. A nulla érvényes adat. A hiányzó találatnál külön ellenőrizd a null értéket.",
  ],
  [
    "Postman",
    "A kéréshez válassz metódust, URL-t és szükség esetén body-t. A Params fül az URL paramétereit kezeli. A válaszban először a státuszt nézd, utána a tartalmat.",
    "Futó duo bank mellett POST http://127.0.0.1:3210/payments, Params alatt amount = 25. Várj 202-t, majd 0-val 400-at. Ellenőrizd az id-t a bank naplójában.",
  ],
  [
    "JSON",
    "A hálózaton szövegként érkező JSON-t a JSON.parse alakítja JavaScript-értékké. A JSON.stringify visszaalakítja szöveggé. A hiányzó mező és a null különbözhet.",
    "Próbáld ki a JSON és tömbök feladatait. Egyik futáskor hagyd le a záró kapcsos zárójelet, és figyeld meg a catch ágat.",
  ],
  [
    "Hibakezelés",
    "A try körébe tedd a hibát dobó műveletet. A catch dönt a válaszról vagy a hiba továbbadásáról. A finally erőforrások felszabadítására jó.",
    "A duo/bank.js fájlban keresd meg a 400 és az 503 választ. Melyiknél biztos, hogy el sem indult a Kafka-küldés? A 400-nál, mert a return megelőzi a send hívást.",
  ],
  [
    "Naplózás",
    "Azonos eseményhez mindkét szolgáltatásban ugyanaz az id tartozzon. Időpont, szolgáltatásnév és státusz segít felépíteni a sorrendet. A tokent hagyd ki.",
    "A duo mappából futtasd a docker compose logs bank notify parancsot. Párosíts egy SENT sort a RECEIVED sorral az id alapján.",
  ],
  [
    "Környezet",
    "A local a saját géped, a dev közös fejlesztői környezet is lehet, a test ellenőrzésre szolgál, a production az éles rendszer. A beállításokat induláskor ellenőrizd.",
    "Számold ki a portot a Number(process.env.PORT ?? 3000) kifejezéssel. Próbáld ki nem számmal is. A hibás értéket még listen előtt utasítsd el.",
  ],
  [
    "Tranzakció",
    "A BEGIN után az ugyanazon adatbázis-kapcsolaton végzett két írás együtt véglegesíthető. Hiba esetén a ROLLBACK visszavonja őket. A COMMIT után küldött Kafka-esemény külön művelet, amely még hibázhat.",
    "A labor/transaction.ts kódjában keresd meg a BEGIN, COMMIT és ROLLBACK helyét. Ha a második írás hibázik, ellenőrizd, hogy elérhető-e a visszagörgetés.",
  ],
];
notes.forEach(([title, text, tryIt]) => {
  const d = node("details", ""),
    a = node("a", "Tudáspróba");
  a.href = "practice.html#" + encodeURIComponent("Kvíz · " + title + "-1");
  d.append(node("summary", title), node("p", text), node("p", tryIt), a);
  el("guides").append(d);
});
