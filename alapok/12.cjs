const lista = [{ id: "A", penz: 0 }, { id: "B", penz: 20 }];
const b = lista.find(sor => sor.id === "B");
const aktiv = lista.filter(sor => sor.penz > 0);
const nevek = lista.map(sor => sor.id);
console.log(b.penz);
console.log(aktiv.length);
console.log(nevek.join(", "));
