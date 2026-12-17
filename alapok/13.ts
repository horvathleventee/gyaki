type Szamla = { id: string; balance: number };
const a: Szamla = { id: "A", balance: 150 };
function ketto(read: (id: string) => number): number[] {
  return [read("A"), read("B")];
}
const keres = (id: string) => {
  if (id === a.id) return a.balance;
  return 50;
};
console.log(ketto(keres));
