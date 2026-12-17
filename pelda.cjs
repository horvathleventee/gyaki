const { execFileSync } = require("node:child_process");
const d = Number(process.argv[2]);
if (!(Number.isInteger(d) && d >= 1 && d <= 15))
  throw Error("Adj meg egy napot 1 és 15 között");
if (d === 1) {
  console.log("A");
  Promise.resolve().then(() => console.log("B"));
  console.log("C");
}
if ([3, 4].includes(d)) {
  process.env.MINTA = "yes";
  process.argv[2] = String(d);
  const { database, read } = require("./sql.cjs");
  database().then(async (db) => {
    try {
      console.table((await db.query(read("0" + d + ".sql"))).rows);
    } finally {
      await db.close();
    }
  });
} else if (d === 14)
  execFileSync(process.execPath, ["check.cjs", "demo", "14"], {
    stdio: "inherit",
  });
else {
  require("ts-node/register");
  const f = require("./megoldas/" + String(d).padStart(2, "0"));
  const e = { eventId: "E1", transferId: "T1" },
    buf = Buffer.from(JSON.stringify(e));
  const sample = {
    1: () => f.pair(async (id) => (id === "ACC-001" ? 150000 : 50000)),
    2: () => [1, "1", 0, 1.2].map(f.amount),
    5: () => f.lookup([{ id: "A" }], "A"),
    6: () => new f.Ledger().debit(150000, 25000),
    7: () => f.query(),
    8: () => f.answers,
    9: () => f.record(e),
    10: () => f.decode(buf),
    11: () =>
      f.lag([
        [5, 3],
        [3, 3],
      ]),
    12: () => f.move("A", "B", 150000, 50000, 25000),
    13: () =>
      f.consume(buf, async (event) => {
        console.log(event);
        return true;
      }),
    15: () => f.diagnose(true, true, false),
  };
  Promise.resolve(sample[d]()).then(console.log);
}
