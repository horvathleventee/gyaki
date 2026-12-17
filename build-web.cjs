const fs = require("node:fs");
const path = require("node:path");
const files = [
  "more.js","cards.js","modes.js","studio.html","studio.js",
  "practice.html",
  "practice.js",
  "practice-tasks.js",
  "practice-worker.js",
  "duo.html",
  "rest-lecke.html",
  "graphql-lecke.html",
  "soap-lecke.html",
  "docker-lecke.html",
  "kafka-lecke.html",
  "lesson.css",
  "gyakorlat.js",
  "graphql-browser.js",
  "START.html",
  "Alapok.html",
  "NodeJS.html",
  "REST.html",
  "rest-api.js",
  "rest-ui.js",
  "haladas.js",
  "rahangolas.js",
  "README.md",
  "LAPTOP.md",
  "LABOR.md",
  "megoldas/PLUSZ.md",
];
for (const file of files) {
  const out = path.join("web-dist", file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(file, out);
}
fs.copyFileSync("START.html", "web-dist/index.html");
