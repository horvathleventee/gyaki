// Írd meg a dekódolót. Két nem üres szöveges mezőt várunk, eventId és transferId néven. Hibás vagy hiányzó adatnál null legyen az eredmény. A laborban indítsd az npm.cmd run notify:demo parancsot, egy másik terminálban az emit parancsot. Nézd meg a GET /notifications választ a 3002-es porton.
export function decode(
  value: Buffer | null,
): { eventId: string; transferId: string } | null {
  throw new Error("TODO – 10. nap");
}
