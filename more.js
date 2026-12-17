function exercise(
  topic,
  title,
  brief,
  tip,
  solution,
  tests,
  start = "// Írd meg a függvény törzsét",
) {
  task(
    topic,
    title,
    brief,
    tip,
    start,
    solution,
    tests,
    tip,
    "Kövesd a mintát az első bemenettel. " + tip,
  );
}
const bug = "Hibakeresés",
  job = "Munkahely",
  dataTopic = "JSON és tömbök";
exercise(
  bug,
  "A nulla is egyenleg",
  "Javítsd a kódot. Csak hiányzó balance esetén legyen null.",
  "A || a nullát is hamisnak veszi. A ?? csak null és undefined esetén vált.",
  "return input.balance ?? null;",
  [
    [{}, null],
    [{ balance: 0 }, 0],
    [{ balance: 3 }, 3],
  ],
  "return input.balance || null;",
);
exercise(
  bug,
  "Elveszett visszatérés",
  "Duplázd a számokat, a tömböt add vissza.",
  "Kapcsos zárójeles nyílfüggvényben írd ki a return kulcsszót.",
  "return input.map(n=>n*2);",
  [
    [
      [2, 3],
      [4, 6],
    ],
    [[], []],
  ],
  "return input.map(n=>{ n*2 });",
);
exercise(
  bug,
  "Összefűzés helyett összeg",
  "Két számszöveg összegét add vissza számként.",
  "Mindkét oldalt alakítsd számmá a Number függvénnyel.",
  "return Number(input[0])+Number(input[1]);",
  [
    [["10", "5"], 15],
    [["0", "1"], 1],
  ],
  "return input[0]+input[1];",
);
exercise(
  bug,
  "Hibás 404",
  "A létező számla státusza 200, a hiányzóé 404.",
  "A find feltétele egyezést vizsgáljon.",
  "return input.rows.find(r=>r.id===input.id)?200:404;",
  [
    [{ rows: accounts, id: "D" }, 404],
    [{ rows: accounts, id: "C" }, 200],
  ],
  "return input.rows.find(r=>r.id)?200:404;",
);
exercise(
  bug,
  "Eltűnt await",
  "Az aszinkron read() az input számot adja. Add vissza a felét.",
  "Előbb várd meg a Promise eredményét, majd oszd el.",
  "return (await read())/2;",
  [
    [6, 3],
    [1, 0.5],
  ],
  "return read()/2;",
);
exercise(
  bug,
  "Kétszer küldött esemény",
  "Add vissza az egyedi eseményazonosítók számát.",
  "A Set az objektumok azonosságát vizsgálja. Előbb emeld ki az id értékeket.",
  "return new Set(input.map(e=>e.id)).size;",
  [
    [[{ id: 1 }, { id: 1 }], 1],
    [[{ id: 2 }, { id: 3 }], 2],
  ],
  "return new Set(input).size;",
);
exercise(
  bug,
  "Pénzösszegek rendezése",
  "Rendezd növekvően a számokat.",
  "A sort alapból szövegként hasonlít. Adj meg összehasonlító függvényt.",
  "return input.sort((a,b)=>a-b);",
  [
    [
      [10, 2, 1],
      [1, 2, 10],
    ],
    [
      [0, -10, 3],
      [-10, 0, 3],
    ],
  ],
  "return input.sort();",
);
exercise(
  bug,
  "Fordított lag",
  "A napló vége és a mentett pozíció alapján számold ki a lemaradást.",
  "A következő mentett pozíciót a napló végéből vond ki.",
  "return input.end-input.saved;",
  [
    [{ end: 12, saved: 9 }, 3],
    [{ end: 0, saved: 0 }, 0],
  ],
  "return input.saved-input.end;",
);
const list = [
  { owner: "A", status: "FAILED", amount: 2 },
  { owner: "B", status: "FAILED", amount: 4 },
  { owner: "A", status: "OK", amount: 7 },
];
exercise(
  job,
  "BANK-121 · Ügyféllista",
  "Az ügyfélszolgálat csak az id-kat kéri az input számlalistából, eredeti sorrendben.",
  "A map minden régi sorhoz egy új értéket állít elő.",
  "return input.map(a=>a.id);",
  [
    [accounts, ["A", "B", "C"]],
    [[], []],
  ],
);
exercise(
  job,
  "BANK-122 · Egyenlegfigyelés",
  "A monitoring a 100 alatti egyenlegű számlák teljes listáját kéri. A 100 határérték már megfelelő.",
  "A filter megtartja a feltételnek megfelelő sorokat.",
  "return input.filter(a=>a.balance<100);",
  [
    [accounts, accounts.slice(1)],
    [[{ balance: 100 }], []],
  ],
);
exercise(
  job,
  "BANK-123 · Ügyfélriport",
  "A riport az input.owner összes tételét kéri az input.rows listából.",
  "A szűrésnél hasonlítsd össze a két owner értéket.",
  "return input.rows.filter(r=>r.owner===input.owner);",
  [
    [{ owner: "A", rows: list }, [list[0], list[2]]],
    [{ owner: "X", rows: list }, []],
  ],
);
exercise(
  job,
  "BANK-124 · Sikertelen átutalások",
  "Az ügyfélszolgálat GET /failed végpontját fejezd be. A bemenet owner és rows. Létező ügyfélnél 200 és csak a saját FAILED sorok, ismeretlennél 404 és null kell. Az ügyfél akkor létezik, ha bármilyen sora van.",
  "Előbb válaszd ki az ügyfél sorait. Csak utána szűrj státuszra.",
  "const own=input.rows.filter(t=>t.owner===input.owner);\nif(!own.length)return {status:404,body:null};\nreturn {status:200,body:own.filter(t=>t.status==='FAILED')};",
  [
    [
      { owner: "A", rows: list },
      { status: 200, body: [list[0]] },
    ],
    [
      { owner: "X", rows: list },
      { status: 404, body: null },
    ],
    [
      { owner: "A", rows: [list[2]] },
      { status: 200, body: [] },
    ],
  ],
  "function getFailed(rows, owner){\n  return {status:200,body:rows};\n}\nreturn getFailed(input.rows,input.owner);",
);
exercise(
  job,
  "BANK-125 · Naplózás",
  "A naplóban csak a requestId és status látszódhat. Az input többi mezőjét hagyd el.",
  "Építs új objektumot a két megengedett mezőből.",
  "return {requestId:input.requestId,status:input.status};",
  [
    [
      { requestId: "r", status: 200, token: "demo" },
      { requestId: "r", status: 200 },
    ],
    [
      { requestId: "x", status: 404, body: {} },
      { requestId: "x", status: 404 },
    ],
  ],
);
exercise(
  job,
  "BANK-126 · Terhelés",
  "Az input balance és amount alapján érvényes terhelésnél az új egyenleg kell. Nem pozitív vagy nem egész összegnél INVALID, fedezethiánynál LOW legyen.",
  "Előbb validálj, utána hasonlítsd össze a számokat.",
  "const {balance,amount}=input;\nif(!Number.isSafeInteger(amount)||amount<=0)return 'INVALID';\nreturn amount>balance?'LOW':balance-amount;",
  [
    [{ balance: 2, amount: 2 }, 0],
    [{ balance: 3, amount: 4 }, "LOW"],
    [{ balance: 1, amount: -1 }, "INVALID"],
    [{ balance: 3, amount: 1.5 }, "INVALID"],
  ],
);
exercise(
  job,
  "BANK-127 · Összesítés",
  "A pénzügy tulajdonosonként kéri az OK tételek összegét egy objektumban. Az üres csoportokat hagyd ki.",
  "A hiányzó részösszeg kezdetben nulla.",
  "const result={};\nfor(const r of input) if(r.status==='OK') result[r.owner]=(result[r.owner]??0)+r.amount;\nreturn result;",
  [
    [list, { A: 7 }],
    [[list[2], list[2]], { A: 14 }],
    [[], {}],
  ],
);
exercise(
  job,
  "BANK-128 · Átvezetés",
  "Az input a, b egyenlegeket és amount pozitív egész összeget tartalmaz. Adj vissza új {a,b} egyenlegeket. Fedezethiánynál mindkettő maradjon eredeti.",
  "Válaszd ki előre, hogy nulla vagy amount legyen a mozgatott összeg.",
  "const {a,b,amount}=input;\nconst move=a>=amount?amount:0;\nreturn {a:a-move,b:b+move};",
  [
    [
      { a: 5, b: 2, amount: 4 },
      { a: 1, b: 6 },
    ],
    [
      { a: 1, b: 2, amount: 3 },
      { a: 1, b: 2 },
    ],
    [
      { a: 4, b: 0, amount: 4 },
      { a: 0, b: 4 },
    ],
  ],
);
exercise(
  dataTopic,
  "Beágyazott mező",
  "Add vissza az input.user.name értékét, hiánynál nullt.",
  "A ?. biztonságosan eléri az opcionális mezőt.",
  "return input.user?.name??null;",
  [
    [{}, null],
    [{ user: { name: "Anna" } }, "Anna"],
  ],
);
exercise(
  dataTopic,
  "JSON olvasása",
  "Az input JSON-szövegből olvasd ki az amount számot.",
  "A JSON.parse szövegből készít objektumot.",
  "return JSON.parse(input).amount;",
  [
    ['{"amount":5}', 5],
    ['{"amount":0}', 0],
  ],
);
exercise(
  dataTopic,
  "Sérült üzenet",
  "Érvényes JSON esetén a feldolgozott értéket add vissza, hibás szövegnél nullt.",
  "A JSON.parse kivételét try/catch kezeli.",
  "try{return JSON.parse(input)}catch{return null}",
  [
    ["{}", {}],
    ["{", null],
    ["false", false],
  ],
);
exercise(
  dataTopic,
  "Kiadások",
  "Csak a negatív tételeket add vissza eredeti sorrendben.",
  "A filter feltétele legyen szigorúan kisebb nullánál.",
  "return input.filter(n=>n<0);",
  [
    [
      [0, -2, 3, -4],
      [-2, -4],
    ],
    [[2], []],
  ],
);
exercise(
  dataTopic,
  "Összegzés",
  "Add vissza az input számlalista teljes egyenlegét.",
  "A reduce második paramétere a kezdőösszeg.",
  "return input.reduce((sum,a)=>sum+a.balance,0);",
  [
    [accounts, 200],
    [[], 0],
    [[{ balance: -1 }], -1],
  ],
);
exercise(
  dataTopic,
  "Egyedi címzettek",
  "Add vissza az input lista különböző címzettjeit első előfordulási sorrendben.",
  "A Set megőrzi a beszúrás sorrendjét. A szétterítés visszaadja a tömböt.",
  "return [...new Set(input)];",
  [
    [
      ["B", "A", "B"],
      ["B", "A"],
    ],
    [[], []],
  ],
);
for (const [i, [title, brief, answer, hint]] of [
  [
    "Összes név",
    "Csak a name oszlop kell id szerint növekvően.",
    "SELECT name FROM accounts ORDER BY id",
    "Az ORDER BY olyan oszlopot is használhat, amelyet nem jelenítesz meg.",
  ],
  [
    "Nullás számla",
    "Csak a nulla egyenlegű számlák id-ja kell.",
    "SELECT id FROM accounts WHERE balance=0",
    "A számot idézőjel nélkül írd.",
  ],
  [
    "Névrészlet",
    "Csak a kis a betűre végződő nevek kellenek id szerint rendezve, kis- és nagybetűt megkülönböztetve.",
    "SELECT name FROM accounts WHERE name LIKE '%a' ORDER BY id",
    "A % a minta elején tetszőleges előtagot jelent.",
  ],
  [
    "Határok",
    "Az 50 és 150 közötti egyenlegek kellenek, a határokkal együtt, növekvően. Csak balance.",
    "SELECT balance FROM accounts WHERE balance BETWEEN 50 AND 150 ORDER BY balance",
    "A BETWEEN mindkét határt tartalmazza.",
  ],
  [
    "Legnagyobb",
    "Csak a legnagyobb egyenlegű számla id-ja kell.",
    "SELECT id FROM accounts ORDER BY balance DESC LIMIT 1",
    "Előbb rendezz, majd korlátozd a sorok számát.",
  ],
  [
    "Darabszám",
    "Hány pozitív egyenleg van? A mező neve legyen n, típusa integer.",
    "SELECT count(*)::int AS n FROM accounts WHERE balance>0",
    "A ::int egész számmá alakítja az eredményt.",
  ],
  [
    "Hibás SQL",
    "Javítsd a kis- és nagybetűtől független keresést. Csak a be kezdetű nevek id-ja kell.",
    "SELECT id FROM accounts WHERE name ILIKE 'be%'",
    "Szövegmintához egyszeres idézőjelet használj.",
  ],
  [
    "Két feltétel",
    "Csak az a vagy A kezdetű, pozitív egyenlegű számlák name mezője kell.",
    "SELECT name FROM accounts WHERE name ILIKE 'a%' AND balance>0",
    "Az AND mindkét feltétel teljesülését kéri.",
  ],
].entries()) {
  const expected = [
    [{ name: "Anna" }, { name: "bela" }, { name: "ANITA" }],
    [{ id: "C" }],
    [{ name: "Anna" }, { name: "bela" }],
    [{ balance: 50 }, { balance: 150 }],
    [{ id: "A" }],
    [{ n: 2 }],
    [{ id: "B" }],
    [{ name: "Anna" }],
  ][i];
  task(
    "SQL",
    title,
    brief,
    sqlprep,
    i === 6
      ? 'SELECT id FROM accounts WHERE name ILIKE "be%"'
      : "SELECT * FROM accounts",
    answer,
    [[null, expected]],
    hint,
    hint,
    "sql",
  );
}
