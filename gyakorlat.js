const lab = document.getElementById("lab");
const $ = (id) => document.getElementById(id);
const json = (o) => JSON.stringify(o, null, 2);
const topic = document.body.dataset.topic;
function graphqlLab() {
  const sdl = `type Account {id:ID!,balance:Int!}
type Transfer {id:ID!,amount:Int!,status:String!,description:String}
type Query {account(id:ID!):Account, transfers:[Transfer!]!}
type Mutation {transfer(from:ID!,to:ID!,amount:Int!,description:String):Transfer!}`;
  const schema = gql.buildSchema(sdl);
  let accounts, transfers;
  const examples = [
    [
      "01 · Egyetlen mező",
      '{ account(id:"ACC-001") { balance } }',
      {},
      "Írd a balance elé az id mezőt, majd futtasd újra. Nézd meg, mi került a válaszba.",
    ],
    [
      "02 · A 7. feladat",
      "query Get($id: ID!) {\n  account(id: $id) { id balance }\n}",
      { id: "ACC-001" },
      "Csak a változókban cseréld a számlát ACC-002-re. A lekérdezés szövegét hagyd meg.",
    ],
    [
      "03 · Két számla",
      `query Par {
  kuldo: account(id:"ACC-001") { ...Adatok }
  fogado: account(id:"ACC-002") { ...Adatok }
}
fragment Adatok on Account { id balance }`,
      {},
      "Vedd ki az id-t a fragmentből. Mindkét számláról eltűnik.",
    ],
    [
      "04 · Feltételes mező",
      'query Nezet($mutat:Boolean!) { account(id:"ACC-001"){ id balance @include(if:$mutat) } }',
      { mutat: false },
      "Írd át a false értéket true-ra, idézőjel nélkül.",
    ],
    [
      "05 · Átutalás",
      `mutation Utal($n:Int!) {
  transfer(from:"ACC-001",to:"ACC-002",amount:$n) {
    id amount status description
  }
}`,
      { n: 25000 },
      "Minden sikeres futtatás új próbaátutalás. Figyeld a két egyenleget, majd válaszd a 06-os mintát.",
    ],
    [
      "06 · Előzmények",
      "query Lista { transfers { id amount status } }",
      {},
      "Ha a lista üres, futtass előtte egy átutalást. A mintaváltás nem törli a könyvelést.",
    ],
    [
      "07 · Hibás mező",
      '{ account(id:"ACC-001") { id balanc } }',
      {},
      "Olvasd el a message szövegét, majd javítsd a balanc nevet balance-ra.",
    ],
    [
      "08 · Részleges válasz",
      '{ jo: account(id:"ACC-001"){balance} rossz: account(id:"X"){balance} }',
      {},
      "Keresd meg az errors és a data mezőt egyszerre. A path megmutatja a hibás ágat.",
    ],
    [
      "09 · Séma",
      '{ __type(name:"Account"){ fields { name } } }',
      {},
      "Az Account helyére írd a Transfer nevet, és nézd meg az elérhető mezőket.",
    ],
  ];
  lab.innerHTML = `<p>Valódi GraphQL-értelmező fut a böngésződben. Az adatok helyben maradnak. A példák kiválasztása csak betölti a kódot, a Futtatás indítja el.</p><details><summary>Elérhető séma</summary><pre id="schema"></pre></details><label>Példák <select id="example"></select></label><p id="hint"></p><label>Művelet<textarea id="query" rows="6" spellcheck="false"></textarea></label><label>Változók (JSON)<textarea id="vars" rows="3" spellcheck="false"></textarea></label><div class="row"><button id="run" class="primary">Futtatás</button><button id="reset">Egyenlegek visszaállítása</button></div><output id="money"></output><details><summary>Így küldenéd POST /graphql kérésben</summary><pre id="wire"></pre></details><h3>Válasz</h3><div id="result" role="status"></div><pre id="response"></pre>`;
  $("schema").textContent = sdl;
  examples.forEach(([t], i) => $("example").add(new Option(t, i)));
  const draw = () =>
    ($("money").textContent = Object.values(accounts)
      .map((a) => a.id + " · " + a.balance.toLocaleString("hu-HU") + " Ft")
      .join("  |  "));
  function reset() {
    accounts = Object.fromEntries(
      [150000, 50000, 0].map((balance, i) => [
        "ACC-00" + (i + 1),
        { id: "ACC-00" + (i + 1), balance },
      ]),
    );
    transfers = [];
    draw();
    $("response").textContent = "";
    $("result").textContent = "Alaphelyzet. Válassz mintát!";
  }
  const rootValue = {
    account: ({ id }) => {
      if (!Object.hasOwn(accounts, id)) throw Error("Nincs ilyen számla");
      return accounts[id];
    },
    transfers: () => transfers,
    transfer: ({ from, to, amount, description }) => {
      if (
        !Object.hasOwn(accounts, from) ||
        !Object.hasOwn(accounts, to) ||
        from === to ||
        amount < 1 ||
        amount > 1000000
      )
        throw Error("Két különböző létező számla és 1–1 000 000 Ft kell.");
      if (accounts[from].balance < amount) throw Error("Nincs fedezet");
      accounts[from].balance -= amount;
      accounts[to].balance += amount;
      const tx = {
        id: "TX-" + (transfers.length + 1),
        amount,
        status: "COMPLETED",
        description,
      };
      transfers.unshift(tx);
      return tx;
    },
  };
  function wire() {
    const query = $("query").value;
    try {
      const variables = JSON.parse($("vars").value || "{}");
      if (
        !variables ||
        typeof variables !== "object" ||
        Array.isArray(variables)
      )
        throw Error();
      $("wire").textContent = json({ query, variables });
      return variables;
    } catch {
      $("wire").textContent =
        "A változókhoz érvényes JSON objektum kell. Például {}.";
    }
  }
  function change() {
    wire();
    $("result").textContent = "Futtasd a módosított kérést.";
    $("response").textContent = "";
  }
  $("query").oninput = $("vars").oninput = change;
  $("example").onchange = () => {
    const [, q, v, h] = examples[$("example").value];
    $("query").value = q;
    $("vars").value = json(v);
    $("hint").textContent = h;
    change();
  };
  $("run").onclick = async () => {
    const variableValues = wire();
    if (!variableValues) {
      $("result").textContent = $("wire").textContent;
      return;
    }
    const out = await gql.graphql({
      schema,
      rootValue,
      source: $("query").value,
      variableValues,
    });
    $("response").textContent = json(out);
    draw();
    $("result").textContent = out.errors
      ? out.data
        ? "Részleges eredmény. Nézd meg az errors.path mezőt."
        : "Hiba. Keresd az errors tömbben a message mezőt."
      : "Sikerült. Hasonlítsd össze a data alakját a kéréseddel.";
  };
  $("reset").onclick = reset;
  reset();
  $("example").onchange();
  $("run").onclick();
}
function kafkaLab() {
  lab.innerHTML = `<p>A modell egy partíciót és két önálló csoportot mutat. Szándékosan külön gomb a feldolgozás és a Kafka-commit. A számlálók a csoportok következő pozícióit jelzik.</p>
<ol><li>Küldj egy eseményt és dolgozd fel. Figyeld meg a mentett sorok számát.</li><li>Commit előtt indítsd újra a fogyasztót, és dolgozd fel újra ugyanazt. Miért maradt egy sor?</li><li>Rögzítsd a pozíciót. Válts az audit csoportra. Mekkora most a lag?</li></ol>
<div class="row"><button id="emit" class="primary">Esemény küldése</button><button id="dup">Utolsó ismétlése</button></div><pre id="events"></pre>
<label>Csoport <select id="group"><option>notify-lab</option><option>audit</option></select></label>
<div class="row"><button id="processOne">1 rekord feldolgozása</button><button id="commit">Offset rögzítése</button><button id="restart">Fogyasztó újraindítása</button><button id="reset">Alaphelyzet</button></div>
<output id="reason"></output><pre id="stats"></pre><small>Szemléltető modell. Az audit csak naplóz. Nem kell hozzá Kafka, és nem küld SMS-t.</small>`;
  let log, groups, saved;
  const current = () => groups[$("group").value];
  function draw(msg) {
    const g = current();
    $("events").textContent =
      "transaction.completed · P0\n" +
      (log
        .map(
          (id, i) =>
            i +
            "   TX-" +
            id +
            "   E-" +
            id +
            (i === g.next ? "   ◀ következő" : ""),
        )
        .join("\n") || "Üres napló");
    $("reason").textContent = msg;
    $("stats").textContent =
      "Napló vége: " +
      log.length +
      "    Értesítéssorok: " +
      saved.size +
      "\n" +
      Object.entries(groups)
        .map(
          ([name, v]) =>
            name +
            " · következő " +
            v.next +
            " · mentett " +
            v.commit +
            " · lag " +
            (log.length - v.commit),
        )
        .join("\n");
    $("dup").disabled = !log.length;
    $("processOne").disabled = g.next >= log.length;
    $("commit").disabled = g.next === g.commit;
  }
  $("reset").onclick = () => {
    log = [];
    saved = new Set();
    groups = {
      "notify-lab": { next: 0, commit: 0 },
      audit: { next: 0, commit: 0 },
    };
    $("group").value = "notify-lab";
    draw("Küldj egy üzenetet.");
  };
  $("emit").onclick = () => {
    log.push(log.length + 1);
    draw("Új rekord került a naplóba. Az értesítésre még várni kell.");
  };
  $("dup").onclick = () => {
    log.push(log.at(-1));
    draw("Ugyanaz az eventId új offseten.");
  };
  $("processOne").onclick = () => {
    const g = current(),
      id = log[g.next++];
    if (g === groups.audit) return draw("Az audit csak olvasott.");
    const duplicate = saved.has(id);
    saved.add(id);
    draw(
      duplicate
        ? "E-" +
            id +
            " már megvolt. Az egyedi kulcs megakadályozta a dupla mentést."
        : "E-" + id + " mentve. A mentett offset még nem változott.",
    );
  };
  $("commit").onclick = () => {
    const g = current();
    g.commit = g.next;
    draw("A következő indítás innen folytatódik.");
  };
  $("restart").onclick = () => {
    const g = current();
    g.next = g.commit;
    draw("Visszaálltunk a mentett pozícióra. Az adatbázis sorai megmaradtak.");
  };
  $("group").onchange = () => draw("Másik csoport, önálló pozíciók.");
  $("reset").onclick();
}
function soapLab() {
  const ns = "http://schemas.xmlsoap.org/soap/envelope/";
  const envelope = (body) => `<s:Envelope xmlns:s="${ns}" xmlns:b="urn:bank">
  <s:Body>
    ${body}
  </s:Body>
</s:Envelope>`;
  lab.innerHTML = `<p>Írd át az ACC-001 értéket ACC-002-re, majd próbálj ki egy ismeretlen számlát. Végül töröld az egyik záró címkét. Figyeld meg a különbséget a hibás XML és a SOAP Fault között.</p>
<label>SOAP 1.1 kérés<textarea rows="9" spellcheck="false" id="xml"></textarea></label>
<div class="row"><button id="submit" class="primary">Kérés ellenőrzése</button><button id="fault">Hibás számla mintája</button><button id="reset">Eredeti kérés</button></div><output id="info"></output><pre id="reply"></pre>
<small>Böngészős modell a GetBalance művelethez. A bemutató csak a minta szerkezetét vizsgálja, teljes XSD-ellenőrzést nem végez.</small>`;
  function fill(id) {
    $("xml").value = envelope(
      "<b:GetBalance>\n      <b:account>" +
        id +
        "</b:account>\n    </b:GetBalance>",
    );
    $("submit").onclick();
  }
  $("submit").onclick = () => {
    const xml = $("xml").value;
    const show = (m, r) => {
      $("info").textContent = m;
      $("reply").textContent = r;
    };
    if (/<!DOCTYPE/i.test(xml))
      return show(
        "A mintában nincs szükség dokumentumtípusra.",
        "Töröld a DOCTYPE részt.",
      );
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror"))
      return show(
        "Az XML nem jól formált. Ellenőrizd a nyitó és záró elemeket.",
        "A kérés még nem jutott el a művelethez.",
      );
    const env = doc.documentElement,
      body = Array.from(env.children).find(
        (e) => e.localName === "Body" && e.namespaceURI === ns,
      );
    const op = body?.firstElementChild,
      field = op?.firstElementChild;
    const fault = (msg, code) =>
      show(
        "HTTP 500 · A SOAP Fault tartalmazza a részleteket.",
        envelope(
          "<s:Fault>\n      <faultcode>s:Client</faultcode>\n      <faultstring>" +
            msg +
            "</faultstring>\n      <detail><b:code>" +
            code +
            "</b:code></detail>\n    </s:Fault>",
        ),
      );
    if (env.localName !== "Envelope" || env.namespaceURI !== ns || !body)
      return show(
        "Ellenőrizd a SOAP 1.1 névterét és a Body elemet.",
        "Az üzenet szerkezete nem felel meg a mintának.",
      );
    if (
      op?.localName !== "GetBalance" ||
      op.namespaceURI !== "urn:bank" ||
      field?.localName !== "account" ||
      field.namespaceURI !== "urn:bank"
    )
      return fault("Ellenőrizd a művelet és a mező nevét.", "INVALID_INPUT");
    const amounts = { "ACC-001": 150000, "ACC-002": 50000, "ACC-003": 0 },
      id = field.textContent.trim();
    if (!Object.hasOwn(amounts, id))
      return fault("Ismeretlen számla", "ACCOUNT_UNKNOWN");
    show(
      "HTTP 200 · Az egyenleget a balance elemben találod.",
      envelope(
        "<b:GetBalanceResponse>\n      <b:balance>" +
          amounts[id] +
          "</b:balance>\n    </b:GetBalanceResponse>",
      ),
    );
  };
  $("xml").oninput = () => {
    $("reply").textContent = "";
    $("info").textContent = "A kérés módosult, ellenőrizd újra.";
  };
  $("fault").onclick = () => fill("ACC-999");
  $("reset").onclick = () => fill("ACC-001");
  $("reset").onclick();
}
function dockerLab() {
  const cases = [
    [
      "A gépeden futó DBeaver",
      "PostgreSQL",
      "127.0.0.1:55432",
      "A gép portja 55432. A Docker innen továbbít az 5432-re.",
    ],
    [
      "A gépeden futó Node.js",
      "Kafka",
      "127.0.0.1:19092",
      "A külső listener 19092. A kafka szolgáltatásnév csak a Compose hálózatán értelmezett.",
    ],
    [
      "A UI konténere",
      "Kafka",
      "kafka:9092",
      "A kapcsolat a belső hálózaton marad, így a szolgáltatásnév és a belső listener kell.",
    ],
    [
      "A gépeden futó böngésző",
      "Kafka UI",
      "127.0.0.1:18080",
      "A Compose a 18080-as portot a UI 8080-as portjára irányítja.",
    ],
    [
      "Másik konténer a Compose hálózatán",
      "PostgreSQL",
      "db:5432",
      "A db a szolgáltatás neve. A belső port 5432.",
    ],
  ];
  lab.innerHTML =
    '<p>Válaszd ki, melyik címre kapcsolódjon a kliens. Ez a feladat nem indít konténert.</p><h3 id="question"></h3><div class="row" id="answers"></div><output id="note"></output><button id="next">Következő helyzet</button>';
  let i = 0;
  function draw() {
    const [client, target, correct, why] = cases[i];
    $("question").textContent =
      i +
      1 +
      "/5 · " +
      client +
      " szeretné elérni ezt a szolgáltatást: " +
      target;
    $("note").textContent = "Honnan indul a kapcsolat?";
    $("answers").replaceChildren(
      ...cases.map(([, , name]) => {
        const b = document.createElement("button");
        b.textContent = name;
        b.onclick = () => {
          $("note").textContent =
            (name === correct ? "Helyes. " : "Próbáld újra. ") + why;
        };
        return b;
      }),
    );
  }
  $("next").onclick = () => {
    i = (i + 1) % cases.length;
    draw();
  };
  draw();
}
({ graphql: graphqlLab, kafka: kafkaLab, soap: soapLab, docker: dockerLab })[
  topic
]();
