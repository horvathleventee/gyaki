// Készíts diagnózist az első hiányzó lépés alapján. Ha nincs könyvelés, adj DB választ. Ha nincs esemény, KAFKA, ha nincs értesítés, CONSUMER, egyébként OK legyen. Utána futtasd a két saját service-t és oldd meg a LABOR.md négy hibajegyét. Írd le a vizsgálatod eredményét a naplóba.
export function diagnose(
  booked: boolean,
  published: boolean,
  saved: boolean,
): string {
  throw new Error("TODO – 15. nap");
}
