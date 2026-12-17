const { connect, topic } = require("./kafka");

async function start() {
  const kafka = await connect("notify");
  const consumer = kafka.consumer({ groupId: "notify-v1" });
  await consumer.connect();
  process.once("SIGTERM", () => consumer.disconnect());
  await consumer.subscribe({ topic, fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ partition, message }) => {
      const event = JSON.parse(message.value.toString("utf8"));
      console.log("RECEIVED", event.id, event.amount, event.currency,
        "partition", partition, "offset", message.offset);
    }
  });
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
