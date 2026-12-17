const { pair } = require("../feladat/01.ts")
const { setTimeout: varj } = require("node:timers/promises")

async function olvas(id) {
  console.log("Kérés", id)
  await varj(id === "ACC-001" ? 300 : 80)
  if (process.argv.includes("--hiba") && id === "ACC-002") {
    throw new Error("A második számla nem elérhető")
  }
  console.log("Válasz", id)
  return id === "ACC-001" ? 150000 : 50000
}

async function main() {
  const [a, b] = await pair(olvas)
  console.log("Összesen", a + b, "Ft")
}
main().catch(hiba => console.log("Nem számolható összeg:", hiba.message))
