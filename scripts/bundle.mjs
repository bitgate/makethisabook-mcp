import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = resolve(root, "dist/index.js");
const checkOnly = process.argv.includes("--check");

// Bundle everything into one self-contained ESM entrypoint so npx runs with zero runtime installs
const result = await build({
  entryPoints: [resolve(root, "src/index.ts")],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  minify: true,
  keepNames: true,
  write: false,
  banner: {
    js: [
      "#!/usr/bin/env node",
      'import { createRequire as __createRequire } from "node:module";',
      "const require = __createRequire(import.meta.url);",
    ].join("\n"),
  },
});

const output = result.outputFiles?.[0]?.text;
if (!output) {
  throw new Error("esbuild produced no output for dist/index.js");
}

if (checkOnly) {
  let committed = "";
  try {
    committed = readFileSync(outPath, "utf8");
  } catch {
    console.error("dist/index.js is missing. Run `npm run bundle` and commit it.");
    process.exit(1);
  }
  if (committed !== output) {
    console.error("dist/index.js is out of date with src/. Run `npm run bundle` and commit the updated file.");
    process.exit(1);
  }
  console.log(`dist/index.js is up to date (${Buffer.byteLength(output, "utf8")} bytes).`);
  process.exit(0);
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, output, "utf8");
chmodSync(outPath, 0o755);
console.log(`Bundled dist/index.js (${Buffer.byteLength(output, "utf8")} bytes).`);
