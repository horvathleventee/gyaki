// Kösd össze a 10. napi dekódolót a save függvénnyel. Hibás adatnál adj vissza false értéket. Érvényesnél add vissza a save eredményét, a mentési hibát hagyd továbbterjedni. Kövesd a labor/notification.ts hívásait. Futtasd a notify:demo változatot saját próbához.
import { decode } from "./10";
export async function consume(
  value: Buffer | null,
  save: (event: { eventId: string; transferId: string }) => Promise<boolean>,
): Promise<boolean> {
  throw new Error("TODO – 13. nap");
}
