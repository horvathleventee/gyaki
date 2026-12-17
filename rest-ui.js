const $ = (id) => document.getElementById(id);
const api = miniApi(),
  base = "/api/users",
  one = base + "/1";
const live =
  location.port === "4173" ||
  location.hostname.endsWith("-4173.app.github.dev");
const presets = [
  [
    "Egy ügyfél",
    "GET",
    one,
    "A GET adatot kér le. Írd át a cím végén az 1-et 2-re, és figyeld meg, mi változik.",
  ],
  [
    "Lista",
    "GET",
    base,
    "Az azonosító nélkül az összes ügyfelet kapod meg egy tömbben.",
  ],
  [
    "Szűrés",
    "GET",
    base + "?active=true&limit=1",
    "Az active szűr, a limit korlátozza a találatok számát. Emeld 2-re a limitet.",
  ],
  [
    "Létrehozás",
    "POST",
    base,
    "Adj nevet az új ügyfélnek. Az id-t a szerver fogja kiosztani.",
    { name: "Levi", active: true },
  ],
  [
    "Részleges módosítás",
    "PATCH",
    one,
    "Csak az elküldött mező módosul. Figyeld meg, hogy a név megmarad.",
    { active: false },
  ],
  [
    "Teljes csere",
    "PUT",
    one,
    "A PUT itt az összes szerkeszthető mezőt várja. Próbáld elhagyni az active mezőt.",
    { name: "Anna Kiss", active: true },
  ],
  [
    "Törlés",
    "DELETE",
    one,
    "Törlés után kérd le újra az 1-es ügyfelet. Az Alaphelyzet visszahozza.",
  ],
  [
    "400 · Hibás adat",
    "POST",
    base,
    "A név szöveg legyen. Cseréld a 42-t egy idézőjelek közé írt névre.",
    { name: 42 },
  ],
  [
    "401 · Nincs token",
    "GET",
    one,
    "A kérésből hiányzik a hitelesítés. Válassz jogosultságot és küldd újra.",
    null,
    "",
  ],
  [
    "403 · Nincs jog",
    "PATCH",
    one,
    "Az olvasó be van jelentkezve, de nem írhat. Válts szerkesztőre.",
    { active: true },
    "reader",
  ],
  [
    "404 · Hiányzik",
    "GET",
    base + "/999",
    "Próbálj ki egy nem létező ügyfélazonosítót.",
  ],
];
const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  415: "Unsupported Media Type",
};
const notes = {
  200: "Sikeres kérés. A törzsben láthatod az eredményt.",
  201: "Létrejött az ügyfél. A Location az új erőforrás címe.",
  204: "Sikeres törlés. A 204-es válasznak nincs törzse.",
  400: "A szerver nem tudta elfogadni a bemenetet.",
  401: "Hiányzik az érvényes hitelesítés.",
  403: "A szerver ismeri a felhasználót, de nincs joga ehhez a művelethez.",
  404: "A kért erőforrás nem található.",
  405: "Az útvonal létezik, de ez a művelet nem használható rajta. Nézd meg az Allow fejlécet.",
  415: "A szerver JSON formátumot vár. Ellenőrizd a Content-Type fejlécet.",
};
const historyList = [];
let lastRows = [],
  step = 0,
  created = null;
const steps = [
  [
    0,
    "Egyetlen ügyfél",
    "Az első GET kérést már elküldtük. Keresd meg Anna nevét a válaszban és az 1-es sort a táblázatban.",
  ],
  [
    10,
    "Mi történik, ha nincs találat?",
    "Most csak az azonosító változott 999-re. Küldd el a kérést. A 404 azt mutatja, hogy ilyen ügyfél nincs.",
  ],
  [
    3,
    "Hozz létre egy ügyfelet",
    "A POST törzsébe írd be a nevet idézőjelek között, majd küldd el. Keresd meg a 201 kódot és a Location fejlécet.",
  ],
  [
    4,
    "Csak az aktív állapot változzon",
    "A PATCH csak az active mezőt küldi. Nézd meg, mi történik a névvel.",
  ],
  [
    5,
    "Most cseréld a teljes adatlapot",
    "A PUT-hoz itt mindkét mező kell. Küldd el, majd nézd meg az előtte és utána értékeket.",
  ],
  [
    6,
    "Töröld a létrehozott ügyfelet",
    "A DELETE után eltűnik a sor. A 204 azt jelenti, hogy sikerült, és nincs választest.",
  ],
  [
    0,
    "Ellenőrizd a törlést",
    "Kérd le a törölt ügyfelet. A 404 most igazolja, hogy már nincs a listában.",
  ],
];
function guide() {
  $("nextStep").disabled = true;
  const [i, title, text] = steps[step];
  $("stepTitle").textContent = step + 1 + "/7 · " + title;
  $("stepText").textContent = text;
  $("nextStep").textContent = step === 6 ? "Újrakezdés" : "Következő lépés";
  const v = [...presets[i]];
  if (step >= 3) v[2] = base + "/" + created;
  loadForm(v, i);
}
$("nextStep").onclick = () => {
  step = (step + 1) % steps.length;
  if (step === 0) return send(true);
  guide();
};
const button = (name, action) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = action;
  return b;
};
function loadForm(
  [label, m, p, h, b, t = "demo", type = "application/json"],
  i = -1,
) {
  $("verb").value = m;
  $("path").value = p;
  $("help").textContent = h;
  $("token").value = t;
  $("type").value = type;
  $("body").value =
    typeof b === "string"
      ? b
      : JSON.stringify(b || { name: "Levi", active: true }, null, 2);
  Array.from($("preset").children).forEach((el, j) =>
    el.setAttribute("aria-pressed", i === j),
  );
  preview();
}
presets.forEach((v, i) =>
  $("preset").append(button(v[0], () => loadForm(v, i))),
);
function fields() {
  const m = $("verb").value;
  return [
    m,
    $("path").value.trim(),
    ["GET", "DELETE"].includes(m) ? "" : $("body").value,
    $("token").value,
    $("type").value,
  ];
}
function headers(m, t, type) {
  return {
    ...(t ? { Authorization: "Bearer " + t } : {}),
    ...(!["GET", "DELETE"].includes(m) ? { "Content-Type": type } : {}),
  };
}
const lines = (h) =>
  Object.entries(h)
    .map(([k, v]) => k + ": " + v)
    .join("\n");
function preview() {
  $("caption").textContent =
    "Az űrlap megváltozott. A választ az új kérés elküldése után látod.";
  $("reply").textContent = "";
  $("why").textContent = "";
  $("effect").textContent = "";
  $("status").textContent = "Küldésre vár";
  $("status").classList.remove("bad");
  const [m, p, b, t, type] = fields();
  $("edit").hidden = ["GET", "DELETE"].includes(m);
  $("plain").hidden = !$("edit").hidden;
  const [path, q] = p.split("?");
  $("parts").textContent =
    "Útvonal: " +
    path +
    (q ? " · Paraméterek: " + q.split("&").join(", ") : "");
  $("wire").textContent =
    m +
    " " +
    p +
    " HTTP/1.1\nHost: " +
    (live ? location.host : "minibank.test") +
    "\n" +
    lines(headers(m, t, type)) +
    "\n\n" +
    b;
}
for (const id of ["verb", "path", "body", "token", "type"])
  $(id).oninput = () => {
    $("help").textContent =
      "Saját kérés. Küldés előtt nézd meg az útvonalat és a fejléceket.";
    for (const b of $("preset").children)
      b.setAttribute("aria-pressed", "false");
    preview();
  };
async function request(m, p, b, t, type) {
  if (
    !live ||
    !/^\/api\/[a-zA-Z0-9/?&=_.%-]*$/.test(p) ||
    p.includes("..") ||
    p.includes("%")
  )
    return api(m, p, b, t, type);
  const r = await fetch(p, {
    method: m,
    headers: headers(m, t, type),
    body: b || undefined,
    cache: "no-store",
    redirect: "error",
  });
  const h = {};
  for (const k of ["Content-Type", "Location", "Allow", "WWW-Authenticate"])
    if (r.headers.has(k)) h[k] = r.headers.get(k);
  return {
    status: r.status,
    headers: h,
    body: r.status === 204 ? undefined : await r.json(),
  };
}
async function send(reset = false) {
  const [m, p, b, t, type] = reset
    ? ["POST", "/api/reset", "{}", "demo", "application/json"]
    : fields();
  $("send").disabled = $("reset").disabled = true;
  try {
    const r = await request(m, p, b, t, type);
    if (reset) {
      step = 0;
      created = null;
      guide();
    }
    const expected = presets[steps[step][0]];
    const target = step >= 3 ? base + "/" + created : expected[2];
    if (reset || (m === expected[1] && p === target &&
        r.status === [200,404,201,200,200,204,404][step])) {
      if (step === 2) created = r.body.id;
      $("nextStep").disabled = false;
    }
    const status = r.status + " " + (reasons[r.status] || "");
    $("status").textContent = status;
    $("status").classList.toggle("bad", r.status >= 400);
    $("why").textContent = notes[r.status];
    $("reply").textContent =
      "HTTP/1.1 " +
      status +
      "\n" +
      lines(r.headers) +
      (r.body === undefined ? "" : "\n\n" + JSON.stringify(r.body, null, 2));
    $("caption").textContent = "Utolsó válasz · " + m + " " + p;
    if (reset) {
      historyList.length = 0;
    } else
      historyList.unshift([
        m + " " + p + " · " + r.status,
        m,
        p,
        "Korábbi kérés. Újraküldéskor az aktuális adatokon hajtod végre.",
        b,
        t,
        type,
      ]);
    historyList.splice(8);
    $("log").replaceChildren(
      ...historyList.map((v) => button(v[0], () => loadForm(v))),
    );
    const all = await request("GET", base, "", "demo", "application/json");
    const before = lastRows.find(
      (row) => String(row.id) === p.split("?")[0].split("/").pop(),
    );
    const describe = (row) =>
      row.name + " (" + (row.active ? "aktív" : "inaktív") + ")";
    $("effect").textContent = reset
      ? "Visszaállt a három mintaügyfél."
      : r.status >= 400
        ? "A kérés nem változtatott az ügyfeleken."
        : m === "GET"
          ? (Array.isArray(r.body)
              ? r.body.length + " találat a listában."
              : "Egyetlen objektum érkezett: " + describe(r.body)) +
            " A GET csak olvas."
          : m === "POST"
            ? "Új ügyfél: " + describe(r.body) + " · azonosító: " + r.body.id
            : m === "DELETE"
              ? "Törölt azonosító: " + p.split("/").pop()
              : "Előtte: " +
                (before ? describe(before) : "ismeretlen") +
                " · Utána: " +
                describe(r.body);
    lastRows = all.body;
    $("rows").replaceChildren();
    for (const row of all.body) {
      const tr = $("rows").insertRow();
      tr.insertCell().append(
        button(row.id, () =>
          loadForm([
            "",
            "GET",
            base + "/" + row.id,
            "A táblázatból választott ügyfél lekérése.",
          ]),
        ),
      );
      tr.insertCell().textContent = row.name;
      tr.insertCell().textContent = row.active ? "Igen" : "Nem";
    }
  } catch {
    $("why").textContent =
      "Nem érhető el a helyi API. Ellenőrizd a tananyag.cjs folyamatot.";
    $("reply").textContent = "";
    $("status").textContent = "Kapcsolati hiba";
  } finally {
    $("send").disabled = $("reset").disabled = false;
  }
}
$("resume").onclick = () => guide();
$("send").onclick = () => send();
$("reset").onclick = () => send(true);
if (live) $("mode").textContent = "Node.js · valódi HTTP";
guide();
send();
