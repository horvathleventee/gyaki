// Írd meg a Ledger.debit metódust. Pozitív egész terhelést vonj le, elégtelen fedezetnél vagy hibás összegnél dobj hibát. Ezután nézd meg a labor/transaction.ts Controller és Module dekorátorait. Keresd meg, hol kapja meg a controller a szolgáltatást.
import { Injectable } from "@nestjs/common";
@Injectable()
export class Ledger {
  debit(balance: number, n: number): number {
    throw new Error("TODO – 06. nap");
  }
}
