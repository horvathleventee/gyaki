const penz = 5000;
const kiadas = 5000;
const eleg = kiadas > 0 && kiadas <= penz;
if (eleg) {
  console.log("Marad:", penz - kiadas);
} else {
  console.log("Ellenőrizd az összeget!");
}
