const { Kafka } = require("kafkajs");
const topic = "demo.payments";

async function connect(clientId) {
  const kafka = new Kafka({ clientId, brokers: ["kafka:9092"] });
  const admin = kafka.admin();
  await admin.connect();
  try {
    await admin.createTopics({
      topics: [{ topic, numPartitions: 1, replicationFactor: 1 }],
      waitForLeaders: true
    });
  } finally {
    await admin.disconnect();
  }
  return kafka;
}

module.exports = { connect, topic };
