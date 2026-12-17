import { listen } from "./shared";
listen(process.argv[2] || "audit", async (v) => console.log(v?.toString()));
