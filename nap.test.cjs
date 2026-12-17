const { database, read, folder } = require("./sql.cjs");
jest.setTimeout(30000);
test("01 Node.js és az eseményhurok", async () => {
  const f = require("./dist/" + folder + "/01");
  const ids = [];
  const pending = f.pair(async (id) => {
    ids.push(id);
    return id.endsWith("1") ? 150000 : 50000;
  });
  pending.catch(() => {});
  expect(ids).toEqual(["ACC-001", "ACC-002"]);
  expect(await pending).toEqual([150000, 50000]);
  await expect(
    f.pair(async () => {
      throw Error("offline");
    }),
  ).rejects.toThrow("offline");
});
test("02 TypeScript és DTO", async () => {
  const f = require("./dist/" + folder + "/02");
  expect(
    [1, 1000000, 0, -1, 1.5, "1", null, 1000001, NaN].map(f.amount),
  ).toEqual([true, true, false, false, false, false, false, false, false]);
});
test("03 SQL • SELECT és WHERE", async () => {
  const db = await database();
  try {
    const sql = read("03.sql");
    expect((await db.query(sql)).rows).toEqual([
      { id: "ACC-001", balance: 150000 },
      { id: "ACC-002", balance: 50000 },
    ]);
  } finally {
    await db.close();
  }
});
test("04 SQL • LIKE és időablak", async () => {
  const db = await database();
  try {
    const sql = read("04.sql");
    expect((await db.query(sql)).rows).toEqual([
      { id: "TX-1" },
      { id: "TX-2" },
    ]);
  } finally {
    await db.close();
  }
});
test("05 REST és HTTP", async () => {
  const f = require("./dist/" + folder + "/05");
  expect(f.lookup([{ id: "A" }], "A")).toEqual({
    status: 200,
    body: { id: "A" },
  });
  expect(f.lookup([], "x")).toEqual({ status: 404, body: null });
});
test("06 NestJS és függőségek", async () => {
  const f = require("./dist/" + folder + "/06");
  const l = new f.Ledger();
  expect(l.debit(10, 4)).toBe(6);
  expect(l.debit(10, 10)).toBe(0);
  for (const n of [0, -1, 11, 1.2]) expect(() => l.debit(10, n)).toThrow();
});
test("07 GraphQL", async () => {
  const f = require("./dist/" + folder + "/07");
  const { graphql, buildSchema } = require("graphql");
  const schema = buildSchema(
    "type Account{id:ID!,balance:Int!,owner:String} type Query{account(id:ID!):Account}",
  );
  for (const id of ["X", "Y"])
    expect(
      await graphql({
        schema,
        source: f.query(),
        operationName: "Get",
        variableValues: { id },
        rootValue: { account: ({ id }) => ({ id, balance: 8 }) },
      }),
    ).toEqual({ data: { account: { id, balance: 8 } } });
});
test("08 SOAP és Docker", async () => {
  const f = require("./dist/" + folder + "/08");
  expect(f.answers).toEqual(["GetBalance", "ACC-001", "Fault", "55432"]);
});
test("09 Kafka • producer", async () => {
  const f = require("./dist/" + folder + "/09");
  const e = { eventId: "evt", transferId: "TX" };
  const r = f.record(e);
  expect(r.key).toBe("TX");
  expect(JSON.parse(r.value)).toEqual(e);
});
test("10 Kafka • consumer", async () => {
  const f = require("./dist/" + folder + "/10");
  for (const v of [
    null,
    "{",
    "null",
    "{}",
    '{"eventId":1,"transferId":"T"}',
    '{"eventId":" ","transferId":"T"}',
  ])
    expect(f.decode(v && Buffer.from(v))).toBeNull();
  const e = { eventId: "E", transferId: "T" };
  expect(f.decode(Buffer.from(JSON.stringify(e)))).toEqual(e);
});
test("11 Kafka • offset és csoport", async () => {
  const f = require("./dist/" + folder + "/11");
  expect(
    f.lag([
      [10, 7],
      [8, 8],
      [6, 1],
    ]),
  ).toBe(8);
  expect(f.lag([])).toBe(0);
});
test("12 Transaction Service", async () => {
  const f = require("./dist/" + folder + "/12");
  expect(f.move("a", "b", 10, 3, 7)).toEqual([3, 10]);
  for (const n of [11, 0, 1.5, -1])
    expect(() => f.move("a", "b", 10, 3, n)).toThrow();
  expect(() => f.move("a", "a", 10, 10, 1)).toThrow();
});
test("13 Notification Service", async () => {
  const f = require("./dist/" + folder + "/13");
  const save = jest.fn(async () => true);
  expect(await f.consume(null, save)).toBe(false);
  expect(save).not.toHaveBeenCalled();
  const e = { eventId: "E", transferId: "T" },
    v = Buffer.from(JSON.stringify(e));
  expect(await f.consume(v, save)).toBe(true);
  expect(save).toHaveBeenCalledWith(e);
  await expect(
    f.consume(v, async () => {
      throw Error("db");
    }),
  ).rejects.toThrow("db");
});
test("14 Idempotencia és újrapróbálás", async () => {
  const db = await database();
  try {
    const sql = read("14.sql");
    await db.exec(
      "create table notifications(event_id text primary key,transfer_id text)",
    );
    for (const pair of [
      ["a", "1"],
      ["a", "2"],
      ["b", "3"],
    ])
      await db.query(sql, pair);
    expect(
      (await db.query("select * from notifications order by event_id")).rows,
    ).toEqual([
      { event_id: "a", transfer_id: "1" },
      { event_id: "b", transfer_id: "3" },
    ]);
  } finally {
    await db.close();
  }
});
test("15 Zárófeladat", async () => {
  const f = require("./dist/" + folder + "/15");
  expect(
    [
      [false, false, false],
      [true, false, false],
      [true, true, false],
      [true, true, true],
    ].map((a) => f.diagnose(...a)),
  ).toEqual(["DB", "KAFKA", "CONSUMER", "OK"]);
});
