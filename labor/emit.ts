import { kafka, setup, topic } from "./shared";
import { record } from "../megoldas/09";
import { randomUUID } from "node:crypto";
async function main() {
  await setup();
  const p = kafka.producer();
  await p.connect();
  const eventId = process.argv[2] || randomUUID();
  try {
    await p.send({
      topic,
      messages: [record({ eventId, transferId: "TEST-" + eventId })],
    });
    console.log(eventId);
  } finally {
    await p.disconnect();
  }
}
main();
