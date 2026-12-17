const { setTimeout: varj } = require("node:timers/promises")

async function mer(blokkol) {
  const kezdet = Date.now()
  const jel = varj(50).then(() => {
    console.log("Az 50 ms-os jel ideje:", Date.now() - kezdet)
  })
  if (blokkol) {
    // Csak szemléltetéshez! Rövid ideig lefoglalja a JS-szálat.
    while (Date.now() - kezdet < 300) {}
  } else {
    await varj(300)
  }
  await jel
}

async function main() {
  await mer(false)
  await mer(true)
}
main().catch(console.error)
