const http = require("node:http");
const fs = require("node:fs");
const files = new Set([
  "ts-lab/tasks.js","ts-lab/engine.js","ts-lab/runner.js","ts-lab/ui.js","typescript.html",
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
  "NodeJS.html",
  "Alapok.html",
  "rahangolas.js",
  "haladas.js",
  "LABOR.md",
  "README.md",
  "megoldas/PLUSZ.md",
  "LAPTOP.md",
]);
const api = require("./rest-api.js")();
for (const name of ["REST.html", "rest-api.js", "rest-ui.js"]) files.add(name);
http
  .createServer(async (req, res) => {
    if (req.url.startsWith("/api/")) {
      let text = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        text += part;
        if (text.length > 16384) {
          res.writeHead(413, { "Content-Type": "application/json" });
          res.end('{"message":"Túl hosszú kérés"}');
          return;
        }
      }
      const r = api(
        req.method,
        req.url,
        text,
        req.headers.authorization?.match(/^Bearer (demo|reader)$/)?.[1] || "",
        req.headers["content-type"] || "",
      );
      res.writeHead(r.status, { ...r.headers, "Cache-Control": "no-store" });
      res.end(JSON.stringify(r.body));
      return;
    }
    const file = req.url.split("?")[0].slice(1) || "START.html";
    if (!files.has(file)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const type = file.endsWith(".css")
      ? "text/css"
      : file.endsWith(".html")
        ? "text/html"
        : file.endsWith(".js")
          ? "text/javascript"
          : "text/plain";
    res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
    const body = file==="typescript.html" ? fs.readFileSync("ts-lab/index.html","utf8").replaceAll('src="','src="ts-lab/') : fs.readFileSync(file, "utf8");
    res.end(
      process.env.CODESPACES
        ? body
            .replaceAll("npm.cmd", "npm")
            .replaceAll(/Set-Location [^\n]*?MiniBank['"]/g, "pwd")
        : body,
    );
  })
  .listen(Number(process.env.PORT || 4173), "127.0.0.1");
