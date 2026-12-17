const lista = [
  { id: "A", balance: 100 },
  { id: "B", balance: 40 },
  { id: "C", balance: 10 }
];
let osszes = 0;
for (const sor of lista) {
  osszes += sor.balance;
  console.log(sor.id, osszes);
}
console.log("Végösszeg:", osszes);
