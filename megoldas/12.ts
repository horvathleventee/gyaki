import { amount } from "./02";
import { Ledger } from "./06";
export function move(
  from: string,
  to: string,
  a: number,
  b: number,
  n: number,
) {
  if (from === to || !amount(n)) throw Error("invalid transfer");
  return [new Ledger().debit(a, n), b + n];
}
