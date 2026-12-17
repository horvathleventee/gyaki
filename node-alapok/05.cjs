const { setTimeout: varj } = require("node:timers/promises")

async function olvas(ms) {
  await varj(ms)
  return ms
}

async function main() {
  console.time("Sorban")
  const a = await olvas(800)
  const b = await olvas(200)
  console.timeEnd("Sorban")

  console.time("Együtt")
  const par = await Promise.all([olvas(800), olvas(200)])
  console.timeEnd("Együtt")
  console.log([a, b], par)
}
main().catch(console.error)
