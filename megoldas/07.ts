export function query(): string {
  return "query Get($id: ID!) { account(id: $id) { id balance } }";
}
