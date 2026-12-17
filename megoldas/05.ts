export function lookup(rows: { id: string }[], id: string) {
  const row = rows.find((r) => r.id === id);
  return row ? { status: 200, body: row } : { status: 404, body: null };
}
