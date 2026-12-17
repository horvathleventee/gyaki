const http = require("node:http");
const { randomUUID } = require("node:crypto");
const { connect, topic } = require("./kafka");

async function start() {
  const kafka = await connect("bank");
  const producer = kafka.producer();
  await producer.connect();

  http.createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    function reply(status, body) {
      res.writeHead(status);
      res.end(JSON.stringify(body));
    }

    const url = new URL(req.url, "http://bank");
    if (req.method !== "POST" || url.pathname !== "/payments") {
      return reply(404, { error: "POST /payments?amount=2500" });
    }
    const amount = Number(url.searchParams.get("amount"));
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return reply(400, { error: "Positive integer required" });
    }

    const event = { id: randomUUID(), amount, currency: "HUF" };
    try {
      await producer.send({
        topic,
        messages: [{ key: event.id, value: JSON.stringify(event) }]
      });
      console.log("SENT", event);
      reply(202, event);
    } catch (error) {
      console.error(error);
      reply(503, { error: "No Kafka confirmation" });
    }
  }).listen(3000, "0.0.0.0", () => console.log("READY bank"));
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
