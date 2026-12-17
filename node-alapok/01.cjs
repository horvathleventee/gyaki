function read(id) {
  console.log("Elindult", id)
  const slow = id === "ACC-001"
  return new Promise(resolve => {
    setTimeout(() => {
      console.log("Megérkezett", id)
      resolve(slow ? 150000 : 50000)
    }, slow ? 800 : 200)
  })
}

async function pair(read) {
  const elso = read("ACC-001")
  const masodik = read("ACC-002")
  const lista = await Promise.all([elso, masodik])
  return lista
}

async function main() {
  console.time("Két számla")
  const folyamat = pair(read)
  console.log("Közben a hívó tovább tud lépni.")
  const eredmeny = await folyamat
  console.log(eredmeny)
  console.timeEnd("Két számla")
}
main().catch(console.error)
