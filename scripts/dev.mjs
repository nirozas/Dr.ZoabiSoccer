import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const viteBin = path.join(root, "node_modules", "vite", "bin", "vite.js");
const wranglerBin = path.join(root, "node_modules", "wrangler", "bin", "wrangler.js");

if (!fs.existsSync(path.join(root, "dist"))) {
  console.log("Building dist/ for local Worker...");
  const build = spawnSync(process.execPath, [viteBin, "build"], { stdio: "inherit" });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const worker = spawn(process.execPath, [wranglerBin, "dev", "--port", "8787"], {
  stdio: "inherit",
});

const vite = spawn(process.execPath, [viteBin], {
  stdio: "inherit",
});

const shutdown = (code = 0) => {
  worker.kill();
  vite.kill();
  process.exit(code);
};

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
worker.on("exit", (code) => {
  if (code && code !== 0) shutdown(code);
});
vite.on("exit", (code) => shutdown(code ?? 0));
