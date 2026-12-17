const http = require("node:http")
const { once } = require("node:events")
const { setTimeout: varj } = require("node:timers/promises")

const szerver = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8")
  if (req.method === "GET" && req.url === "/accounts/A") {
    await varj(150)
    res.end(JSON.stringify({ id: "A", balance: 1200 }))
  } else {
    res.statusCode = 404
    res.end(JSON.stringify({ error: "Nincs ilyen útvonal" }))
  }
})

async function main() {
  szerver.listen(0, "127.0.0.1")
  await once(szerver, "listening")
  try {
    const cim = "http://127.0.0.1:" + szerver.address().port
    for (const id of ["A", "B"]) {
      const valasz = await fetch(cim + "/accounts/" + id)
      const adat = await valasz.json()
      console.log(valasz.status, valasz.ok, adat)
    }
  } finally {
    szerver.close()
  }
}
main().catch(console.error)
