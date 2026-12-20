import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const prismaCli = path.join(root, "node_modules", "prisma", "build", "index.js");
const turboCli = path.join(root, "node_modules", "turbo", "bin", "turbo");

const generate = spawnSync(
  process.execPath,
  [prismaCli, "generate", "--schema", path.join(root, "packages", "db", "prisma", "schema.prisma")],
  {
    cwd: path.join(root, "packages", "db"),
    stdio: "inherit",
  },
);

if (generate.status !== 0) {
  process.exit(generate.status ?? 1);
}

console.log("");
console.log("Starting every app:");
console.log("  HARI CREATIVES  http://localhost:3000");
console.log("  Aurevia web     http://localhost:3001");
console.log("  Platform API    http://localhost:4000");
console.log("  Aurevia media   http://localhost:4010");
console.log("");

const turbo = spawn(
  process.execPath,
  [turboCli, "run", "dev", "--filter=./apps/*", "--ui=stream"],
  {
    cwd: root,
    stdio: "inherit",
  },
);

const stop = (signal) => {
  if (!turbo.killed) {
    turbo.kill(signal);
  }
};

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));

turbo.on("exit", (code, signal) => {
  if (signal) {
    process.exit(1);
  }
  process.exit(code ?? 0);
});
