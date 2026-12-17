const { spawn } = require("node:child_process"),
  assert = require("node:assert/strict");
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const children = [];
async function request(path, data, status = 200) {
  const res = await fetch(
    "http://127.0.0.1:" + (path === "/notifications" ? 3002 : 3001) + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const body = await res.json();
  assert.equal(res.status, status, JSON.stringify(body));
  return body;
}
async function wait(check) {
  let error;
  for (let n = 0; n < 100; n++) {
    if (children.some((c) => c.exitCode !== null))
      throw Error("A szolgáltatás kilépett");
    try {
      if (await check()) return;
    } catch (e) {
      error = e;
    }
    await delay(400);
  }
  throw error || Error("Időtúllépés");
}
async function main() {
  for (const name of ["transaction", "notification"])
    children.push(
      spawn(
        process.execPath,
        ["-r", "ts-node/register", "labor/" + name + ".ts", "demo"],
        { stdio: "inherit" },
      ),
    );
  await wait(() => request("/notifications"));
  await wait(() => request("/transactions"));
  const get = (id) => request("/accounts/" + id).then((a) => a.balance);
  let from = "ACC-001",
    to = "ACC-002";
  if ((await get(from)) < 1) [from, to] = [to, from];
  const a = await get(from),
    b = await get(to);
  const gql = (query) => request("/graphql", { query });
  assert.deepEqual(await gql('{account(id:"' + from + '"){balance}}'), {
    data: { account: { balance: a } },
  });
  await request("/transactions", { from, to, amount: -1 }, 400);
  await request("/transactions", { from, to, amount: a + 1 }, 409);
  assert.equal(await get(from), a);
  const tx = await request(
    "/transactions",
    { from, to, amount: 1, description: "Próba" },
    201,
  );
  assert.equal(await get(from), a - 1);
  assert.equal(await get(to), b + 1);
  let first;
  await wait(async () => {
    first = (await request("/notifications")).find(
      (r) => r.transfer_id === tx.id,
    );
    return first;
  });
  const { Kafka } = require("kafkajs");
  const producer = new Kafka({ brokers: ["127.0.0.1:19092"] }).producer();
  await producer.connect();
  try {
    await producer.send({
      topic: "transaction.completed",
      messages: [
        {
          key: tx.id,
          value: JSON.stringify({ eventId: first.event_id, transferId: tx.id }),
        },
        {
          key: tx.id,
          value: JSON.stringify({
            eventId: "check-" + tx.id,
            transferId: "check-" + tx.id,
          }),
        },
      ],
    });
  } finally {
    await producer.disconnect();
  }
  await wait(async () =>
    (await request("/notifications")).some(
      (r) => r.transfer_id === "check-" + tx.id,
    ),
  );
  assert.equal(
    (await request("/notifications")).filter((r) => r.transfer_id === tx.id)
      .length,
    1,
  );
  const back = await gql(
    'mutation {transfer(from:"' + to + '",to:"' + from + '",amount:1){id}}',
  );
  assert.equal(await get(from), a);
  await wait(async () => {
    const rows = await request("/notifications");
    return [tx.id, back.data.transfer.id].every(
      (id) => rows.filter((r) => r.transfer_id === id).length === 1,
    );
  });
  console.log(
    "OK – REST, GraphQL, fedezet, PostgreSQL, Kafka és duplikációszűrés",
  );
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => children.forEach((c) => c.kill()));
