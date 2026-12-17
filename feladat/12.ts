// Valósítsd meg a move függvényt. A visszatérési érték [új küldő, új fogadó]. Használd a 2. és 6. napi szabályokat. Saját számlára és hibás összeggel tilos utalni. Indítsd az npm.cmd run bank parancsot. A laborleírás alapján küldj átutalást és ellenőrizd mindkét egyenleget.
import { amount } from "./02";
import { Ledger } from "./06";
export function move(
  from: string,
  to: string,
  a: number,
  b: number,
  n: number,
) {
  throw new Error("TODO – 12. nap");
}
