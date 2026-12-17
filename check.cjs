const { execFileSync } = require("child_process");
function run(bin, ...args) {
  execFileSync(
    process.execPath,
    ["--experimental-vm-modules", require.resolve(bin), ...args],
    { stdio: "inherit" },
  );
}
const [mode, day] = process.argv.slice(2);
if (mode === "demo") process.env.MINTA = "yes";
if (day && !/^([1-9]|1[0-5])$/.test(day)) throw Error("1–15 közötti nap kell");
try {
  run(
    "typescript/bin/tsc",
    "-p",
    mode === "demo" ? "tsconfig.demo.json" : "tsconfig.json",
  );
  run(
    "jest/bin/jest",
    "--runInBand",
    "--silent",
    ...(day ? ["-t", "^" + day.padStart(2, "0") + " "] : []),
  );
} catch {
  process.exitCode = 1;
}
