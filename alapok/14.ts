async function olvas(id: string): Promise<number> {
  if (id === "A") return 150;
  throw new Error("Ismeretlen számla");
}
async function indit() {
  const keres = olvas("A");
  const penz = await keres;
  console.log(penz + 50);
}
indit().catch(hiba => console.log(hiba.message));
