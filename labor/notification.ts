import "reflect-metadata";
import { Controller, Module, Get } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { listen, pool, lesson, sql } from "./shared";
const db = pool("notice");
const { consume } = lesson("13");
@Controller()
class Api {
  @Get("notifications") async list() {
    return (
      await db.query(
        "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100",
      )
    ).rows;
  }
}
@Module({ controllers: [Api] })
class App {}
async function main() {
  const insert = sql();
  const app = await NestFactory.create(App);
  await app.listen(3002, "127.0.0.1");
  await listen("notify-lab", async (value) => {
    const sent = await consume(
      value,
      async (e: { eventId: string; transferId: string }) => {
        const result = await db.query(insert, [e.eventId, e.transferId]);
        if (result.rowCount === 1) console.log("Szimulált SMS", e.transferId);
        return result.rowCount === 1;
      },
    );
    if (!sent) console.warn("Hibás vagy ismételt esemény");
  });
}
main();
