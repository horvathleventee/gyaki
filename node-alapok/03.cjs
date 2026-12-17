async function egyenleg(id) {
  if (id !== "A") throw new Error("Nincs ilyen számla")
  return 1200
}

async function main() {
  const keres = egyenleg("A")
  console.log(typeof keres)
  const osszeg = await keres
  console.log(osszeg + 300)
  try {
    await egyenleg("B")
  } catch (hiba) {
    console.log("Sikertelen lekérés:", hiba.message)
  } finally {
    console.log("Ellenőrzés vége")
  }
}
main().catch(console.error)
