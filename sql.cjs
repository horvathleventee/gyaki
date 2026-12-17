const { PGlite } = require("@electric-sql/pglite");
const fs = require("fs");
const folder = process.env.MINTA === "yes" ? "megoldas" : "feladat";
const read = (file) => fs.readFileSync(folder + "/" + file, "utf8");
async function database() {
  const db = new PGlite();
  await db.exec(fs.readFileSync("bank.sql", "utf8"));
  return db;
}
module.exports = { database, read, folder };
if (require.main === module)
  database().then(async (db) => {
    try {
      console.table(
        (await db.query(read(process.argv[2].padStart(2, "0") + ".sql"))).rows,
      );
    } finally {
      await db.close();
    }
  });
