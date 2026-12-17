const { readFile } = require("node:fs/promises")
const path = require("node:path")

async function main() {
  const hely = path.join(__dirname, "..", "package.json")
  const szoveg = await readFile(hely, "utf8")
  const projekt = JSON.parse(szoveg)
  console.log(projekt.name)
  console.log(projekt.scripts.test)
}
main().catch(console.error)
