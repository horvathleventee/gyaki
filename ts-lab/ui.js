const $ = (id) => document.getElementById(id),
  key = "minibank.typescript.v1";
let saved = {},
  current = 0,
  worker,
  timer;
try {
  saved = JSON.parse(localStorage.getItem(key) || "{}") || {};
} catch {}
const url = URL.createObjectURL(
  new Blob([compilerSource, "\n(", runWorker.toString(), ")()"], {
    type: "text/javascript",
  }),
);
function stop() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  $("run").disabled = false;
}
function list() {
  $("list").replaceChildren();
  lessons.forEach((l, i) => {
    if (Math.floor(i / 6) !== $("group").selectedIndex) return;
    const b = document.createElement("button");
    b.textContent = (saved[i]?.pass ? "✓ " : "") + (i + 1) + ". " + l.title;
    b.setAttribute("aria-current", String(current === i));
    b.onclick = () => openLesson(i);
    $("list").append(b);
  });
  const n = lessons.filter((_, i) => saved[i]?.pass).length;
  $("bar").value = n;
  $("progress").textContent = n + " / 30 megoldva";
}
function openLesson(i) {
  stop();
  current = i;
  const l = lessons[i];
  $("group").selectedIndex = Math.floor(i / 6);
  for (const id of ["title", "brief", "hint", "base", "solution"])
    $(id).textContent = l[id];
  $("base").hidden = !l.base;
  $("number").textContent = i + 1 + ". feladat";
  $("intro").textContent = l.tests
    ? "A solve függvényt egészítsd ki. Példahívás • solve(" +
      l.tests[0][0].map((x) => JSON.stringify(x)).join(", ") +
      ") → " +
      JSON.stringify(l.tests[0][1])
    : "Az Answer nevet tartsd meg. Csak típust kell definiálnod. Az unknown kezdetben bármilyen értéket jelölhet.";
  if (i >= 28)
    $("intro").textContent +=
      " A read() adott. A számla 150, B számla 0, más azonosítóhoz null tartozik.";
  $("code").value = saved[i]?.code ?? l.start;
  $("next").disabled = i === 29;
  $("help").open = $("answer").open = false;
  $("result").textContent = saved[i]?.pass
    ? "✓ Korábban sikerült."
    : "Az Ellenőrzés gombbal fordítsd le a kódot.";
  list();
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    $("progress").textContent +=
      " · A helyi mentés nem elérhető. Ments fájlba.";
  }
}
function edit() {
  stop();
  saved[current] = { code: $("code").value, pass: false };
  list();
  save();
  $("result").textContent = "Futtasd újra az ellenőrzést.";
}
$("code").oninput = edit;
$("group").onchange = () => openLesson($("group").selectedIndex * 6);
$("next").onclick = () => openLesson(current + 1);
$("reset").onclick = () => {
  if (confirm("Visszaállítod a kezdőkódot?")) {
    $("code").value = lessons[current].start;
    edit();
  }
};
$("use").onclick = () => {
  $("code").value = lessons[current].solution;
  edit();
};
$("run").onclick = () => {
  stop();
  $("result").textContent = "Fordítás…";
  $("run").disabled = true;
  function finish(ok, text) {
    stop();
    $("result").textContent = (ok ? "✓ Sikerült!\n" : "") + text;
    saved[current] = { code: $("code").value, pass: ok };
    list();
    save();
  }
  try {
    worker = new Worker(url);
    worker.onmessage = (e) => finish(e.data.ok, e.data.text);
    worker.onerror = (e) =>
      finish(
        false,
        e.message ||
          "A böngésző letiltotta a fordítót. Próbáld az online változatot.",
      );
    timer = setTimeout(
      () => finish(false, "Időkorlát. Ellenőrizd a ciklusokat."),
      12000,
    );
    worker.postMessage({ lesson: lessons[current], code: $("code").value });
  } catch (e) {
    finish(false, e.message);
  }
};
$("code").onkeydown = (e) => {
  if (e.ctrlKey && e.key === "Enter") $("run").click();
};
$("export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ts: 1, saved })], { type: "application/json" }),
  );
  a.download = "minibank-ts.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("import").onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3000000) throw Error();
    const data = JSON.parse(await file.text());
    if (data.ts !== 1 || !data.saved) throw Error();
    lessons.forEach((_, i) => {
      const entry = data.saved[i];
      if (typeof entry?.code === "string")
        saved[i] = { code: entry.code, pass: entry.pass === true };
    });
    openLesson(current);
    save();
    $("notice").textContent = "Betöltve.";
  } catch {
    $("notice").textContent =
      "Használj a TypeScript-gyakorlóból mentett JSON-fájlt.";
  } finally {
    e.target.value = "";
  }
};
openLesson(0);
