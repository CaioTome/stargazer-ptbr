import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

const assetsToCopy = [
  ["types/index.d.ts", "types/index.d.ts"],
  ["starforged/dataforged.json", "starforged/dataforged.json"],
  ["starforged/dataforged.pt-br.json", "starforged/dataforged.pt-br.json"],
  ["ironsworn/datasworn.json", "ironsworn/datasworn.json"],
];

for (const [relSrc, relDst] of assetsToCopy) {
  const srcPath = path.join(srcDir, relSrc);
  const dstPath = path.join(distDir, relDst);
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  fs.copyFileSync(srcPath, dstPath);
}

const esmBridge = `import cjs from "./index.js";

const {
  starforged,
  starforgedPtBr,
  ironsworn,
  starforgedLocales,
  getStarforgedData,
} = cjs;

export {
  starforged,
  starforgedPtBr,
  ironsworn,
  starforgedLocales,
  getStarforgedData,
};
`;

fs.writeFileSync(path.join(distDir, "index-esm.mjs"), esmBridge, "utf8");
fs.rmSync(path.join(distDir, "index-esm.js"), { force: true });
