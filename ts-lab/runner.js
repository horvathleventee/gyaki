function runWorker() {
  self.onmessage = async ({ data: { lesson, code } }) => {
    try {
      const source = lesson.base + "\n" + code + "\n" + lesson.check;
      const opts = {
        target: ts.ScriptTarget.ES2020,
        strict: true,
        skipLibCheck: true,
        noEmitOnError: true,
        types: [],
        noImplicitReturns: true,
      };
      let output = "";
      const files = { ...libs, "answer.ts": source };
      const host = {
        getSourceFile(name, version) {
          return files[name] !== undefined
            ? ts.createSourceFile(name, files[name], version)
            : undefined;
        },
        getDefaultLibFileName: () => "lib.es2020.d.ts",
        getCurrentDirectory: () => "",
        getDirectories: () => [],
        getCanonicalFileName: (n) => n,
        useCaseSensitiveFileNames: () => true,
        getNewLine: () => "\n",
        fileExists: (n) => Object.hasOwn(files, n),
        readFile: (n) => files[n],
        writeFile: (n, s) => {
          output = s;
        },
      };
      const program = ts.createProgram(["answer.ts"], opts, host);
      const errors = ts.getPreEmitDiagnostics(program);
      if (errors.length) {
        const lines = code.split("\n").length,
          offset = lesson.base.split("\n").length;
        const feedback = errors.slice(0, 4).map((d) => {
          const line = d.file
            ? d.file.getLineAndCharacterOfPosition(d.start).line - offset + 1
            : 0;
          if (line > lines)
            return "A típus eltér az elvárttól. Ellenőrizd a nevet, a mezőket, az opcionális részeket és a visszatérési típust.";
          const help = {
            2322: "Az érték típusa nem illik a megadott típushoz.",
            2339: "Ezen a típuson nincs ilyen mező.",
            2304: "Ismeretlen név. Nézd meg a helyesírást.",
            2355: "A függvényből hiányzik a visszatérés.",
            18047: "Az érték null is lehet. Vizsgáld meg használat előtt.",
            1005: "Hiányzik egy jel a kódból.",
          };
          return (
            (line > 0 ? line + ". sor · " : "") +
            "TS" +
            d.code +
            " " +
            (help[d.code] || "") +
            "\n" +
            ts.flattenDiagnosticMessageText(d.messageText, "\n")
          );
        });
        return postMessage({ ok: false, text: feedback.join("\n\n") });
      }
      if (!lesson.tests)
        return postMessage({
          ok: true,
          text: "A típus megfelel a feladatnak.",
        });
      program.emit();
      const read = async (id) =>
        ({
          A: { id: "A", balance: 150, owner: "Anna" },
          B: { id: "B", balance: 0, owner: "Béla" },
        })[id] ?? null;
      const solve = new Function("read", output + "\nreturn solve;")(read);
      const clean = (x) =>
        x && typeof x === "object"
          ? Array.isArray(x)
            ? x.map(clean)
            : Object.fromEntries(
                Object.keys(x)
                  .sort()
                  .map((k) => [k, clean(x[k])]),
              )
          : x;
      let ok = true;
      const rows = [];
      for (const [args, want] of lesson.tests) {
        const got = await solve(...structuredClone(args));
        const pass = JSON.stringify(clean(got)) === JSON.stringify(clean(want));
        ok = ok && pass;
        rows.push(
          (pass ? "✓" : "✗") +
            " solve(" +
            args.map((x) => JSON.stringify(x)).join(", ") +
            ")\nElvárt • " +
            JSON.stringify(want) +
            "\nKapott • " +
            JSON.stringify(got),
        );
      }
      postMessage({ ok, text: rows.join("\n\n") });
    } catch (e) {
      postMessage({ ok: false, text: String(e) });
    }
  };
}
