const today = new Date().toLocaleDateString("sv-SE");
const day = Math.floor(Date.parse(today) / 86400000);
let queue = tasks,
  mode = "all",
  answers = {};
const theory = tasks.filter(
  (t) =>
    t.kind === "choice" &&
    !["Kvíz · Angol", "Kvíz · Kimenet"].includes(t.topic),
);
function pick(pool, n) {
  const sorted = [...pool].sort(
    (a, b) =>
      (state[b.id]?.miss || 0) - (state[a.id]?.miss || 0) ||
      Number(!!state[a.id]?.passed) - Number(!!state[b.id]?.passed) ||
      ((tasks.indexOf(a) * 37 + day * 13) % 115) -
        ((tasks.indexOf(b) * 37 + day * 13) % 115),
  );
  return sorted.slice(0, n);
}
function daily() {
  const saved = state._daily;
  if (
    saved?.date === today &&
    saved.ids.every((id) => tasks.some((t) => t.id === id))
  )
    return saved.ids.map((id) => tasks.find((t) => t.id === id));
  const set = [
    ...pick(theory, 5),
    ...pick(
      tasks.filter((t) => t.kind === "js" && t.topic !== bug),
      3,
    ),
    ...pick(
      tasks.filter((t) => t.topic === bug),
      2,
    ),
    ...pick(
      tasks.filter((t) => t.kind === "sql"),
      2,
    ),
  ];
  set.push(
    ...pick(
      tasks.filter((t) => !set.includes(t)),
      1,
    ),
  );
  state._daily = { date: today, ids: set.map((t) => t.id), done: [] };
  save();
  return set;
}
function changeMode(value) {
  mode = value;
  answers = {};
  $("modePicker").value = value;
  queue =
    value === "daily"
      ? daily()
      : value === "exam"
        ? [...new Set(theory.map((t) => t.topic))].map(
            (topic) =>
              pick(
                theory.filter((t) => t.topic === topic),
                1,
              )[0],
          )
        : value === "errors"
          ? tasks.filter((t) => state[t.id]?.miss > 0)
          : value === "all"
            ? tasks
            : tasks.filter((t) => t.topic === value);
  if (!queue.length) {
    $("summary").textContent =
      "Még nincs elrontott feladat. Válassz a teljes feladattárból.";
    mode = "all";
    queue = tasks;
    $("modePicker").value = "all";
  } else $("summary").textContent = "";
  $("topic").disabled = mode !== "all";
  $("solutionBox").hidden = $("hintBox").hidden = mode === "exam";
  select(queue[0]);
}
function report() {
  if (mode === "daily")
    $("summary").textContent =
      today +
      " · " +
      state._daily.done.length +
      " / 13 kész. Öt elméleti kérdés, három kód, két hibajavítás, két SQL és egy ismétlés vagy új feladat.";
  if (mode === "exam") {
    const done = Object.keys(answers).length;
    $("summary").textContent =
      "Interjú · " +
      done +
      " / " +
      queue.length +
      " válasz. Az első válasz számít.\n" +
      (done === queue.length
        ? "Eredmény • " +
          Object.values(answers).filter(Boolean).length +
          " / " +
          done +
          "\n" +
          queue
            .map(
              (t) => t.topic.slice(7) + " • " + (answers[t.id] ? "1/1" : "0/1"),
            )
            .join("\n")
        : "");
  }
}
function record(passed) {
  const old = state[active.id] || {};
  state[active.id] = {
    code: $("code").value,
    passed,
    miss: passed ? Math.max(0, (old.miss || 0) - 1) : (old.miss || 0) + 1,
  };
  if (mode === "daily" && passed && !state._daily.done.includes(active.id))
    state._daily.done.push(active.id);
  if (mode === "exam" && !(active.id in answers)) answers[active.id] = passed;
  save();
  renderList();
  report();
}
function showChoices(t) {
  const choice = t.kind === "choice";
  $("choices").replaceChildren();
  $("code").hidden =
    $("reset").hidden =
    document.querySelector('label[for="code"]').hidden =
      choice;
  $("loadSolution").hidden = choice;
  if (!choice) return;
  $("mode").textContent =
    t.topic === "Kvíz · Kimenet"
      ? "Tippelj a futási sorrend ismeretében."
      : "Egy helyes válasz van.";
  $("brief").textContent = "";
  $("code").value = "";
  t.options.forEach((option) => {
    const b = document.createElement("button");
    b.textContent = option;
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      for (const other of $("choices").children)
        other.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-pressed", "true");
      $("code").value = option;
    };
    $("choices").append(b);
  });
}
$("modePicker").onchange = (e) => changeMode(e.target.value);
$("restart").onclick = () => changeMode(mode);

select(
  tasks.find((t) => encodeURIComponent(t.id) === location.hash.slice(1)) ||
    tasks[0],
);
