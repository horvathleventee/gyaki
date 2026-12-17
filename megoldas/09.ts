export function record(event: { eventId: string; transferId: string }) {
  return { key: event.transferId, value: JSON.stringify(event) };
}
