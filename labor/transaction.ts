import "reflect-metadata";
import {
  Controller,
  Module,
  Get,
  Post,
  Param,
  Body,
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ServiceUnavailableException,
  HttpCode,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { buildSchema, graphql } from "graphql";
import { randomUUID } from "node:crypto";
import { kafka, topic, setup, pool, lesson } from "./shared";
const db = pool("postgres"),
  producer = kafka.producer();
const { move } = lesson("12"),
  { record } = lesson("09");
interface TransferDto {
  from: string;
  to: string;
  amount: number;
  description?: string;
}
const schema = buildSchema(`
type Account {id:ID!,balance:Int!}
type Transfer {id:ID!,amount:Int!,status:String!,description:String}
type Query {account(id:ID!):Account, transfers:[Transfer!]!}
type Mutation {transfer(from:ID!,to:ID!,amount:Int!,description:String):Transfer!}
`);
@Injectable()
class Bank {
  async account(id: string) {
    const row = (await db.query("SELECT * FROM accounts WHERE id=$1", [id]))
      .rows[0];
    if (!row) throw new NotFoundException();
    return row;
  }
  async list() {
    return (
      await db.query(
        "SELECT * FROM transfers ORDER BY created_at DESC LIMIT 50",
      )
    ).rows;
  }
  async send(input: TransferDto) {
    const { from, to, amount, description } = input ?? {};
    if (
      typeof from !== "string" ||
      typeof to !== "string" ||
      from === to ||
      !lesson("02").amount(amount) ||
      (description != null && typeof description !== "string")
    )
      throw new BadRequestException();
    const id = randomUUID(),
      c = await db.connect();
    let result;
    try {
      await c.query("BEGIN");
      // Mindkét irányban azonos sorrendben zárolunk.
      const rows = (
        await c.query(
          "SELECT * FROM accounts WHERE id IN ($1,$2) ORDER BY id FOR UPDATE",
          [from, to],
        )
      ).rows;
      if (rows.length !== 2) throw new NotFoundException();
      const balance = (key: string) => rows.find((r) => r.id === key).balance;
      if (balance(from) < amount) throw new ConflictException("Nincs fedezet");
      const [a, b] = move(from, to, balance(from), balance(to), amount);
      await c.query("UPDATE accounts SET balance=$1 WHERE id=$2", [a, from]);
      await c.query("UPDATE accounts SET balance=$1 WHERE id=$2", [b, to]);
      result = (
        await c.query(
          "INSERT INTO transfers(id,sender,recipient,amount,description,status) VALUES($1,$2,$3,$4,$5,'COMPLETED') RETURNING *",
          [id, from, to, amount, description],
        )
      ).rows[0];
      await c.query("COMMIT");
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
    try {
      await producer.send({
        topic,
        messages: [record({ eventId: randomUUID(), transferId: id })],
      });
    } catch {
      throw new ServiceUnavailableException(
        "Már könyvelve, a küldés bizonytalan. Ne ismételd meg! " + id,
      );
    }
    return result;
  }
}
@Controller()
class Api {
  constructor(private bank: Bank) {}
  @Get("accounts/:id") get(@Param("id") id: string) {
    return this.bank.account(id);
  }
  @Get("transactions") list() {
    return this.bank.list();
  }
  @Post("transactions") create(@Body() dto: TransferDto) {
    return this.bank.send(dto);
  }
  @Post("graphql") @HttpCode(200) gql(
    @Body() body: { query: string; variables?: Record<string, unknown> },
  ) {
    if (typeof body?.query !== "string") throw new BadRequestException();
    return graphql({
      schema,
      source: body.query,
      variableValues: body.variables,
      rootValue: {
        account: ({ id }: { id: string }) => this.bank.account(id),
        transfers: () => this.bank.list(),
        transfer: (dto: TransferDto) => this.bank.send(dto),
      },
    });
  }
}
@Module({ controllers: [Api], providers: [Bank] })
class App {}
async function main() {
  await setup();
  await producer.connect();
  const app = await NestFactory.create(App);
  await app.listen(3001, "127.0.0.1");
}
main();
