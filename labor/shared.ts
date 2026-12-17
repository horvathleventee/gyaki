import { Pool } from "pg";
import { Kafka } from "kafkajs";
import { readFileSync } from "node:fs";
export const topic = "transaction.completed";
export const kafka = new Kafka({
  clientId: "mini",
  brokers: ["127.0.0.1:19092"],
});
export const pool = (database: string) =>
  new Pool({
    host: "127.0.0.1",
    port: 55432,
    user: "postgres",
    password: "local-demo-only",
    database,
  });
export const source = process.argv[2] === "demo" ? "megoldas" : "feladat";
export const lesson = (d: string) => require("../" + source + "/" + d);
export const sql = () => readFileSync(source + "/14.sql", "utf8");
export async function setup() {
  const admin = kafka.admin();
  await admin.connect();
  try {
    await admin.createTopics({
      topics: [{ topic, numPartitions: 3, replicationFactor: 1 }],
      waitForLeaders: true,
    });
  } finally {
    await admin.disconnect();
  }
}
export async function listen(
  groupId: string,
  handle: (v: Buffer | null) => Promise<void>,
) {
  await setup();
  const c = kafka.consumer({ groupId });
  await c.connect();
  await c.subscribe({ topic, fromBeginning: true });
  await c.run({
    eachMessage: async ({ message, partition }) => {
      console.log("partition", partition, "offset", message.offset);
      await handle(message.value);
    },
  });
}
