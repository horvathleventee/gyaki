const fs = require("node:fs");
require("esbuild").buildSync({
  stdin: {
    contents:
      'import {buildSchema,graphql} from "graphql";window.gql={buildSchema,graphql}',
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: "graphql-browser.js",
  banner: {
    js:
      "/*!\n" + fs.readFileSync("node_modules/graphql/LICENSE", "utf8") + "*/",
  },
});
