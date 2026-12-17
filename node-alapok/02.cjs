const arak = { alma: 200, korte: 350 }

function ar(nev) {
  return arak[nev]
}

function kosar(leker) {
  const tetelek = [leker("alma"), leker("korte")]
  return tetelek[0] + tetelek[1]
}

console.log(kosar(ar))
console.log(kosar(() => 100))
