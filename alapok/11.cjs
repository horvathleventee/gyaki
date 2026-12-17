const dupla = (x) => x * 2;
const novel = (x) => {
  return x + 1;
};
function alkalmaz(muvelet, szam) {
  return muvelet(szam);
}
console.log(alkalmaz(dupla, 4));
console.log(alkalmaz(novel, 4));
