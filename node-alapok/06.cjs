const { setTimeout: varj } = require("node:timers/promises")

async function lassu() {
  await varj(250)
  console.log("A másik kérés befejeződött")
  return 50000
}

async function main() {
  const feladatok = [lassu(), Promise.reject(new Error("offline"))]
  try {
    await Promise.all(feladatok)
  } catch (hiba) {
    console.log("A közös kérés hibája:", hiba.message)
  }
  const reszek = await Promise.allSettled(feladatok)
  for (const elem of reszek) {
    if (elem.status === "fulfilled") console.log(elem.value)
    else console.log(elem.reason.message)
  }
}
main().catch(console.error)
