import { Injectable } from "@nestjs/common";
@Injectable()
export class Ledger {
  debit(balance: number, n: number): number {
    if (!Number.isInteger(n) || n <= 0 || n > balance)
      throw Error("invalid debit");
    return balance - n;
  }
}
