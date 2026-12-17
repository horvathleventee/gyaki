const $ = (id) => document.getElementById(id);
const key = "minibank.practice.v1";
let state = {},
  active,
  worker,
  timer;
try {
  state = JSON.parse(localStorage.getItem(key) || "{}");
} catch {}
if (!state || typeof state !== "object" || Array.isArray(state)) state = {};
const topics = [...new Set(tasks.map((t) => t.topic))];
const links = [
  "Alapok.html",
  "NodeJS.html",
  "START.html#3",
  "rest-lecke.html",
  "graphql-lecke.html",
  "kafka-lecke.html",
  "soap-lecke.html",
  "docker-lecke.html",
];
const levels = ["Alap", "Közepes", "Összetett"];
topics.forEach((topic) => {
  const o = document.createElement("option");
  o.textContent = topic;
  $("topic").append(o);
});
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    $("storage").textContent =
      "A böngésző nem tudott menteni. Használd a Mentés fájlba gombot.";
  }
}
function stop() {
  if (worker) worker.terminate();
  worker = null;
  clearTimeout(timer);
  $("run").disabled = false;
}
function renderList() {
  $("list").replaceChildren();
  (mode === "all"
    ? tasks.filter((t) => t.topic === $("topic").value)
    : queue
  ).forEach((t, i) => {
    const b = document.createElement("button");
    b.textContent =
      ((
        mode === "exam"
          ? answers[t.id]
          : mode === "daily"
            ? state._daily.done.includes(t.id)
            : state[t.id]?.passed
      )
        ? "✓ "
        : "") +
      (mode === "all"
        ? t.kind === "choice"
          ? "Kérdés " + (i + 1)
          : levels[
              Math.min(
                2,
                Math.floor(
                  (i * 3) / tasks.filter((x) => x.topic === t.topic).length,
                ),
              )
            ]
        : i + 1) +
      " · " +
      t.title;
    b.setAttribute("aria-current", String(t === active));
    b.onclick = () => select(t);
    $("list").append(b);
  });
  const count = tasks.filter((t) => state[t.id]?.passed).length;
  $("progress").max = tasks.length;
  $("progress").value = count;
  $("progressText").textContent =
    count +
    " / " +
    tasks.length +
    " feladat sikeres. A pipa a jelenleg mentett kód ellenőrzését jelzi.";
}
function select(t) {
  stop();
  active = t;
  $("topic").value = t.topic;
  $("title").textContent = t.title;
  $("brief").textContent = t.brief;
  $("prep").textContent = t.prep;
  $("code").value = state[t.id]?.code ?? t.start;
  $("hint").textContent = t.hint;
  $("solution").textContent = t.solution;
  $("why").textContent = t.why;
  $("hintBox").open = false;
  $("solutionBox").open = false;
  const subject = t.topic.replace("Kvíz · ", "");
  $("lesson").href = links[topics.indexOf(subject)] || "studio.html#notes";
  $("mode").textContent =
    t.kind === "js"
      ? "A függvény törzsét írd meg. Az input a bemenet. Return segítségével add vissza az eredményt."
      : t.kind === "sql"
        ? "Egy SQL-lekérdezést írj. A sorok és az oszlopok eredményét ellenőrizzük."
        : t.kind === "graphql"
          ? "GraphQL-lekérdezést írj. A válasz teljes data objektumát ellenőrizzük."
          : "XML-üzenetet írj. A szerkezetet és a névtereket is ellenőrizzük.";
  $("status").textContent = "Írj megoldást, majd futtasd.";
  $("output").textContent = "";
  $("next").disabled = queue.indexOf(t) === queue.length - 1;
  showChoices(t);
  report();
  history.replaceState(null, "", "#" + encodeURIComponent(t.id));
  renderList();
}
function edited() {
  stop();
  state[active.id] = {
    ...state[active.id],
    code: $("code").value,
    passed: false,
  };
  save();
  renderList();
}
$("code").oninput = () => {
  stop();
  edited();
  $("status").textContent = "Módosult a kód. Futtasd újra az ellenőrzést.";
};
$("topic").onchange = () =>
  select(tasks.find((t) => t.topic === $("topic").value));
$("reset").onclick = () => {
  if (confirm("Visszaállítod ennek a feladatnak a kezdőkódját?")) {
    $("code").value = active.start;
    edited();
  }
};
$("loadSolution").onclick = () => {
  $("code").value = active.solution;
  edited();
};
$("next").onclick = () => select(queue[queue.indexOf(active) + 1]);
const canonical = (v) =>
  JSON.stringify(
    v && typeof v === "object"
      ? Array.isArray(v)
        ? v.map((x) => JSON.parse(canonical(x)))
        : Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, JSON.parse(canonical(v[k]))]),
          )
      : v,
  );
function finish(result) {
  stop();
  if (result.error) {
    record(false);
    $("status").textContent = "Nem sikerült a futtatás.";
    $("output").textContent = result.error;
    return;
  }
  let passed = true;
  $("output").textContent = active.tests
    .map(([input, expected], i) => {
      const got = result.actual[i],
        ok = canonical(got) === canonical(expected);
      passed &&= ok;
      return (
        (ok ? "✓" : "✗") +
        " " +
        (i + 1) +
        ". próba\nBemenet • " +
        JSON.stringify(input) +
        "\nElvárt • " +
        JSON.stringify(expected) +
        "\nKapott • " +
        JSON.stringify(got)
      );
    })
    .join("\n\n");
  record(passed);
  if (active.kind === "choice") $("output").textContent += "\n" + active.why;
  $("status").textContent = passed
    ? "Sikerült minden próba! Jöhet a következő feladat."
    : "Van eltérés. Hasonlítsd össze az elvárt és kapott értéket, vagy nyisd le a tippet.";
}
function xmlCheck(code) {
  const doc = new DOMParser().parseFromString(code, "text/xml");
  if (doc.querySelector("parsererror"))
    throw Error("Hibás XML. Ellenőrizd a nyitó és záró tageket.");
  const ns = "http://schemas.xmlsoap.org/soap/envelope/";
  const root = doc.documentElement;
  const children = (e, n, local) =>
    [...e.children].filter(
      (x) => x.namespaceURI === n && x.localName === local,
    );
  if (root.namespaceURI !== ns || root.localName !== "Envelope")
    throw Error("SOAP 1.1 Envelope szükséges.");
  const body = children(root, ns, "Body");
  if (body.length !== 1 || body[0].children.length !== 1)
    throw Error("Egy Body és benne egy művelet vagy Fault szükséges.");
  if (active.tests[0][1] === "fault") {
    const fault = children(body[0], ns, "Fault")[0];
    if (!fault) throw Error("A Body alatt SOAP Fault szükséges.");
    const c = [...fault.children].find((x) => x.localName === "faultcode");
    const s = [...fault.children].find((x) => x.localName === "faultstring");
    const [prefix, local] = (c?.textContent.trim() || "").split(":");
    if (
      local !== "Client" ||
      c.lookupNamespaceURI(prefix) !== ns ||
      s?.textContent.trim() !== "Nincs ilyen számla"
    )
      throw Error("Ellenőrizd a Client hibakód névterét és a hibaszöveget.");
    return "fault";
  }
  const op = children(body[0], "urn:bank", "GetBalance")[0];
  if (!op) throw Error("GetBalance művelet kell urn:bank névtérben.");
  const ids = children(op, "urn:bank", "id");
  if (ids.length !== 1) throw Error("Pontosan egy id elem szükséges.");
  return ids[0].textContent.trim();
}
$("run").onclick = () => {
  stop();
  if (active.kind !== "choice") edited();
  $("run").disabled = true;
  $("status").textContent =
    active.kind === "sql"
      ? "PostgreSQL indítása… Elsőre akár fél perc is lehet."
      : "Futtatás…";
  $("output").textContent = "";
  if (active.kind === "choice") {
    if (!$("code").value) {
      stop();
      $("status").textContent = "Előbb jelölj meg egy választ.";
      return;
    }
    finish({ actual: [$("code").value] });
    return;
  }
  if (active.kind === "xml") {
    try {
      finish({ actual: [xmlCheck($("code").value)] });
    } catch (e) {
      finish({ error: e.message });
    }
    return;
  }
  worker = new Worker("practice-worker.js");
  worker.onmessage = (e) => finish(e.data);
  worker.onerror = (e) =>
    finish({ error: e.message || "Nem sikerült betölteni a futtatót." });
  timer = setTimeout(
    () =>
      finish({
        error:
          "Időkorlát. Ellenőrizd a ciklusokat. SQL esetén nézd meg az internetkapcsolatot, majd próbáld újra.",
      }),
    active.kind === "sql" ? 60000 : 5000,
  );
  worker.postMessage({ task: active, code: $("code").value });
};
$("export").onclick = () => {
  const a = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, state }, null, 2)], {
      type: "application/json",
    }),
  );
  a.href = url;
  a.download = "minibank-gyakorlas.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("import").onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2000000) throw Error("A mentés legfeljebb 2 MB lehet.");
    const data = JSON.parse(await file.text());
    if (data.version !== 1 || !data.state || typeof data.state !== "object")
      throw Error("Ez nem megfelelő MiniBank-mentés.");
    for (const t of tasks) {
      const item = data.state[t.id];
      if (item && typeof item.code === "string")
        state[t.id] = {
          code: item.code,
          passed: item.passed === true,
          miss: Number.isSafeInteger(item.miss) ? item.miss : 0,
        };
    }
    const plan = data.state._daily;
    if (
      plan?.date === today &&
      Array.isArray(plan.ids) &&
      plan.ids.length === 13 &&
      new Set(plan.ids).size === 13 &&
      plan.ids.every((id) => tasks.some((t) => t.id === id)) &&
      Array.isArray(plan.done)
    ) {
      state._daily = {
        date: today,
        ids: plan.ids,
        done: [...new Set(plan.done.filter((id) => plan.ids.includes(id)))],
      };
    }
    save();
    changeMode(mode);
    $("storage").textContent =
      "Betöltve. A mentett eredmények is visszakerültek.";
  } catch (err) {
    $("storage").textContent = err.message;
  } finally {
    e.target.value = "";
  }
};
