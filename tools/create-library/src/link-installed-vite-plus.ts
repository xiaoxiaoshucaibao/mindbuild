import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";

const packageDir = process.cwd();
const installed = findInstalledVitePlus(dirname(packageDir));
const local = join(packageDir, "node_modules", "vite-plus");
if (!installed || existsSync(local)) {
  process.exit(0);
}

mkdirSync(join(packageDir, "node_modules"), { recursive: true });
symlinkSync(installed, local, process.platform === "win32" ? "junction" : "dir");

function findInstalledVitePlus(start: string) {
  let current = start;
  while (current !== dirname(current)) {
    const candidate = join(current, "node_modules", "vite-plus");
    if (existsSync(join(candidate, "dist", "toolchain.json"))) {
      return candidate;
    }
    current = dirname(current);
  }
  return undefined;
}
