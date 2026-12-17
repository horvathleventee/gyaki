export function decode(
  value: Buffer | null,
): { eventId: string; transferId: string } | null {
  try {
    const e = JSON.parse(value?.toString() ?? "");
    return typeof e?.eventId === "string" &&
      e.eventId.trim() &&
      typeof e.transferId === "string" &&
      e.transferId.trim()
      ? e
      : null;
  } catch {
    return null;
  }
}
