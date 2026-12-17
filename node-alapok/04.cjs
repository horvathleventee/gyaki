async function munka() {
  console.log("2. A függvény elindul")
  await Promise.resolve(42)
  console.log("4. A függvény folytatódik")
}

console.log("1. Kezdés")
setTimeout(() => console.log("5. Időzítő"), 0)
munka()
console.log("3. A hívó folytatódik")
