const lessons = [];
function type(
  title,
  brief,
  hint,
  answer,
  base = "",
  start = "type Answer = unknown;",
) {
  lessons.push({
    title,
    brief,
    hint,
    base,
    start,
    solution: "type Answer = " + answer + ";",
    check:
      "type Expected = " +
      answer +
      ";\ntype Normalize<T> = T extends object ? {[K in keyof T]: T[K]} : T;\ntype Same<A,B> = (<T>()=>T extends A?1:2) extends (<T>()=>T extends B?1:2) ? true : false;\ntype Assert<T extends true> = T;\ntype Check = Assert<Same<Normalize<Answer>,Normalize<Expected>>>;",
  });
}
function code(
  title,
  brief,
  hint,
  start,
  solution,
  tests,
  base = "",
  check = "",
) {
  lessons.push({ title, brief, hint, start, solution, tests, base, check });
}
const account =
  "interface Account { id: string; balance: number; owner: string }";
const a = { id: "A", balance: 150, owner: "Anna" },
  b = { id: "B", balance: 0, owner: "Béla" };
type(
  "Számlaazonosító",
  "Az Answer típusa tetszőleges szöveg legyen, például „ACC-001”.",
  "A type új nevet ad egy típusnak. A string szöveget jelöl. Az idézőjeles 'A' csak egyetlen értéket engedne.",
  "string",
);
type(
  "Egyenleg",
  "Egész és tört értékeket is elfogadó számtípust adj meg.",
  "A number a JavaScript számainak típusa. A '150' idézőjellel már szöveg.",
  "number",
);
type(
  "Aktív ügyfél",
  "A true és false értékek típusa kell.",
  "A logikai érték típusa boolean. A 'true' szöveg nem logikai érték.",
  "boolean",
);
type(
  "Egy számla",
  "Hozz létre egy objektumtípust szöveges id és számszerű balance mezőkkel.",
  "A kapcsos zárójelben mezőnév után kettősponttal jelölöd a típust. A mezők sorrendje szabad.",
  "{ id: string; balance: number }",
);
type(
  "Tranzakciók listája",
  "Az Answer tetszőleges hosszúságú számtömb legyen.",
  "Egy típus után a [] tömböt jelöl. Az Array<T> is használható.",
  "number[]",
);
type(
  "Két különböző adat",
  "Pontosan két elem kell. Az első egy szöveges id, a második egy összeg.",
  "A tuple rögzíti az elemek számát és helyét. Például [boolean, string] két külön típust ír le.",
  "[string,number]",
);
type(
  "Megengedett állapotok",
  "Csak PENDING, FAILED és OK szöveg lehessen az érték.",
  "Az idézőjeles literálokat | jellel válaszd el. Ez a union, vagyis több lehetséges típus uniója.",
  '"PENDING" | "FAILED" | "OK"',
);
type(
  "Hiányzó számla",
  "Az Answer legyen Account vagy null.",
  "A null külön típus. A | mindkét lehetőséget megengedi.",
  "Account | null",
  account,
);
type(
  "Megjegyzés",
  "Az amount kötelező szám, a note elhagyható szöveg. Írd meg az Answer interfészt.",
  "A mezőnév után tett ? jelzi, hogy hiányozhat. Az interface is objektumtípust ír le.",
  "{ amount:number; note?:string }",
  "",
  "interface Answer {\n  amount: number;\n}",
);
lessons.at(-1).solution = "interface Answer { amount: number; note?: string }";
type(
  "Írásvédett azonosító",
  "Az id szöveg csak olvasható legyen, a balance szám módosítható.",
  "A readonly közvetlenül a mező neve elé kerül. A TypeScript fordításkor ellenőrzi a módosítást.",
  "{ readonly id:string; balance:number }",
);
function fn(
  title,
  brief,
  hint,
  args,
  ret,
  body,
  tests,
  base = "",
  generic = "",
  check = "",
) {
  const header = "function solve" + generic + "(" + args + "): " + ret + " {\n";
  code(
    title,
    brief,
    hint,
    header + "  // Ide írj\n}",
    header + "  " + body + "\n}",
    tests,
    base,
    check,
  );
}
fn(
  "Jóváírás",
  "Add vissza az egyenleg és az összeg összegét.",
  "A paraméterek után a zárójelet követő number a visszatérés típusa. A return adja át a számot a hívónak.",
  "balance:number, amount:number",
  "number",
  "return balance + amount;",
  [
    [[100, 20], 120],
    [[0, 5], 5],
  ],
);
fn(
  "Tulajdonos",
  "Add vissza a számla tulajdonosának nevét.",
  "Az Account mezőit ponttal éred el. A visszatérés szöveg.",
  "row:Account",
  "string",
  "return row.owner;",
  [
    [[a], "Anna"],
    [[b], "Béla"],
  ],
  account,
);
fn(
  "Keresés id alapján",
  "Add vissza a kért számlát vagy nullt. Az üres tömböt is kezeld.",
  "A find első találatot vagy undefined értéket ad. A ?? segítségével válts nullra.",
  "rows:Account[], id:string",
  "Account | null",
  "return rows.find(r => r.id === id) ?? null;",
  [
    [[[a, b], "B"], b],
    [[[a], "X"], null],
    [[[], "A"], null],
  ],
  account,
);
fn(
  "Nulla is adat",
  "Számla esetén az egyenleget add vissza. Hiányzó számlánál -1 kell.",
  "A ?. biztonságos mezőelérés. A ?? megtartja a 0 értéket is.",
  "row:Account|null",
  "number",
  "return row?.balance ?? -1;",
  [
    [[a], 150],
    [[b], 0],
    [[null], -1],
  ],
  account,
);
fn(
  "Szöveg vagy szám",
  "Az összeg érkezhet számszövegként is. Mindig számot adj vissza. Csak érvényes számokat kapsz.",
  "A typeof érték alapján szűkíti a típust. A Number szöveget számmá alakít.",
  "value:string|number",
  "number",
  "return typeof value === 'string' ? Number(value) : value;",
  [
    [["20"], 20],
    [[15], 15],
    [["0"], 0],
  ],
);
fn(
  "Ismeretlen bemenet",
  "Csak pozitív, biztonságosan ábrázolható egész számra adj true-t.",
  "Az unknown értéket használat előtt vizsgáld meg typeof segítségével. A Number.isSafeInteger kiszűri a törteket.",
  "value:unknown",
  "boolean",
  "return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;",
  [
    [[10], true],
    [["10"], false],
    [[0], false],
    [[1.5], false],
    [[null], false],
  ],
);
fn(
  "Szűrés",
  "Add vissza a pozitív egyenlegű számlák azonosítóit eredeti sorrendben.",
  "A filter szűri a sorokat. A map minden megmaradt elemből egy mezőt emel ki.",
  "rows:Account[]",
  "string[]",
  "return rows.filter(r=>r.balance>0).map(r=>r.id);",
  [
    [[[a, b]], ["A"]],
    [[[]], []],
    [[[b]], []],
  ],
  account,
);
fn(
  "Összesített egyenleg",
  "Add össze a számlák egyenlegét. Üres listánál 0 kell.",
  "A reduce második argumentuma a kezdőösszeg. Egy ciklus is jó megoldás.",
  "rows:Account[]",
  "number",
  "return rows.reduce((sum,r)=>sum+r.balance,0);",
  [
    [[[a, b]], 150],
    [[[]], 0],
    [[[a, a]], 300],
  ],
  account,
);
type(
  "Callback típusa",
  "Egy függvényt írj le, amely szöveges id-t kap és számot ad vissza.",
  "A függvénytípusban a nyíl után a visszaadott érték típusa áll. A paraméter neve szabad.",
  "(id:string)=>number",
);
lessons.at(-1).check = lessons
  .at(-1)
  .check.replace("Normalize<Answer>,Normalize<Expected>", "Answer,Expected");
fn(
  "HTTP-válasz",
  "Siker esetén a számla id-ját, hiba esetén a message mezőt add vissza.",
  "A status értéke eldönti, a két típus közül melyiket kaptad. Az if ágon belül már elérhető a megfelelő mező.",
  "result:Result",
  "string",
  "if(result.status === 200) return result.body.id;\n  return result.message;",
  [
    [[{ status: 200, body: a }], "A"],
    [[{ status: 404, message: "Hiányzik" }], "Hiányzik"],
  ],
  account +
    "\ntype Result = {status:200; body:Account} | {status:404; message:string}",
);
type(
  "Részleges módosítás",
  "Az Account minden mezője legyen opcionális, eredeti típussal.",
  "A Partial<T> elhagyhatóvá teszi a mezőket. PATCH kérésnél lehet hasznos.",
  "Partial<Account>",
  account,
);
type(
  "Publikus nézet",
  "Az Account típusból csak az id és owner maradjon.",
  "A Pick első argumentuma a forrás, a második a megtartandó mezőnevek uniója.",
  "Pick<Account,'id'|'owner'>",
  account,
);
type(
  "Belső mező elhagyása",
  "Az Account minden mezője kell a balance kivételével.",
  "Az Omit a kizárandó mezőket kapja második argumentumként.",
  "Omit<Account,'balance'>",
  account,
);
type(
  "Változatlan pillanatkép",
  "Legyen az Account összes mezője csak olvasható.",
  "A Readonly<T> az első szint mezőit védi fordításkor.",
  "Readonly<Account>",
  account,
);
type(
  "Státuszonkénti számláló",
  "Minden Status értékhez legyen pontosan egy kötelező számmező.",
  "A Record<K,V> a K kulcsokhoz V típusú értékeket rendel.",
  "Record<Status,number>",
  "type Status = 'OK' | 'FAILED' | 'PENDING'",
);
type(
  "Érvényes kulcsok",
  "Az Account tulajdonságneveinek uniója legyen az Answer.",
  "A keyof operátor egy típus kulcsait adja vissza. A típus változását is követi.",
  "keyof Account",
  account,
);
fn(
  "Első elem generikusan",
  "Bármilyen típusú tömb első elemét add vissza, üres tömbnél nullt.",
  "A T a hívásnál megadott elemtípust jelöli. A hossz alapján dönts, mert a 0 is lehet első elem.",
  "rows:T[]",
  "T|null",
  "return rows.length ? rows[0] : null;",
  [
    [[[0, 1]], 0],
    [[["A", "B"]], "A"],
    [[[]], null],
  ],
  "",
  "<T>",
  "const firstCheck: <T>(rows:T[])=>T|null = solve;",
);
fn(
  "Típusbiztos mezőolvasás",
  "Add vissza az átadott objektum kiválasztott mezőjét.",
  "K extends keyof T csak létező kulcsot enged. A T[K] annak a mezőnek a típusa. Használj szögletes zárójelet.",
  "row:T, key:K",
  "T[K]",
  "return row[key];",
  [
    [[a, "balance"], 150],
    [[b, "owner"], "Béla"],
    [[{ ok: true }, "ok"], true],
  ],
  "",
  "<T, K extends keyof T>",
  "const fieldCheck:<T,K extends keyof T>(r:T,k:K)=>T[K]=solve;",
);
code(
  "Aszinkron egyenleg",
  "A read(id) Promise-ban ad számlát vagy nullt. Adj vissza egyenleget, hiánynál nullt.",
  "Az await után Account vagy null érkezik. Az async függvény ezt Promise-ba csomagolja.",
  "async function solve(id:string):Promise<number|null>{\n  // Ide írj\n}",
  "async function solve(id:string):Promise<number|null>{\n  const row=await read(id);\n  return row?.balance ?? null;\n}",
  [
    [["A"], 150],
    [["B"], 0],
    [["X"], null],
  ],
  account + "\ndeclare function read(id:string):Promise<Account|null>;",
  "const asyncCheck:(id:string)=>Promise<number|null>=solve;",
);
code(
  "Két számla együttes lekérése",
  "Kérd le a két id-hoz tartozó számlát. Mindkét találatnál add vissza az egyenlegek összegét, hiánynál nullt.",
  "A Promise.all megvárja mindkét lekérést. Az eredmény sorrendje a bemeneti sorrendet követi. Ellenőrizd a null értékeket.",
  "async function solve(a:string,b:string):Promise<number|null>{\n  // Ide írj\n}",
  "async function solve(a:string,b:string):Promise<number|null>{\n  const [x,y]=await Promise.all([read(a),read(b)]);\n  if(!x || !y) return null;\n  return x.balance+y.balance;\n}",
  [
    [["A", "B"], 150],
    [["B", "B"], 0],
    [["X", "A"], null],
    [["A", "A"], 300],
  ],
  account + "\ndeclare function read(id:string):Promise<Account|null>;",
  "const pairCheck:(a:string,b:string)=>Promise<number|null>=solve;",
);
