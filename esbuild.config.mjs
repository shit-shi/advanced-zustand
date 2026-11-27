import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const distDir = fileURLToPath(new URL("./dist", import.meta.url));

await rm(distDir, { recursive: true, force: true });

await build({
  absWorkingDir: projectRoot,
  entryPoints: ["src/index.ts"],
  outfile: `${distDir}/index.js`,
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: ["es2020"],
  packages: "external",
  jsx: "automatic",
  sourcemap: true,
  sourcesContent: true,
  treeShaking: true,
  logLevel: "info",
});
