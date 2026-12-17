export function lag(offsets: [number, number][]): number {
  return offsets.reduce((sum, [end, next]) => sum + end - next, 0);
}
