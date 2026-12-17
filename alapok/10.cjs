function marad(penz, kiadas) {
  if (kiadas > penz) {
    throw new Error("Nincs elég pénz");
  }
  return penz - kiadas;
}
try {
  const uj = marad(20, 30);
  console.log(uj);
} catch (hiba) {
  console.log(hiba.message);
}
console.log("Vége");
