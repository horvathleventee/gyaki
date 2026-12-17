export function diagnose(
  booked: boolean,
  published: boolean,
  saved: boolean,
): string {
  if (!booked) return "DB";
  if (!published) return "KAFKA";
  return saved ? "OK" : "CONSUMER";
}
