export async function pair(
  read: (id: string) => Promise<number>
): Promise<number[]> {
  const elso = read("ACC-001");
  const masodik = read("ACC-002");
  const lista = await Promise.all([elso, masodik]);
  return lista;
}
async function keres(id: string) {
  if (id === "ACC-001") return 150000;
  return 50000;
}
async function indit() {
  const lista = await pair(keres);
  console.log(lista[0] + lista[1]);
}
indit().catch(hiba => console.log(hiba.message));
