import { decode } from "./10";
export async function consume(
  value: Buffer | null,
  save: (event: { eventId: string; transferId: string }) => Promise<boolean>,
): Promise<boolean> {
  const event = decode(value);
  return event ? save(event) : false;
}
