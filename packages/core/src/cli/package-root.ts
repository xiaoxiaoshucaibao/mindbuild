import { findPackageJSON } from "node:module";
import { basename, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function packageRoot(moduleUrl = import.meta.url): string {
  const manifest = findPackageJSON(moduleUrl);
  if (manifest === undefined || basename(manifest) !== "package.json") {
    throw new Error(`Could not find the package root from ${moduleUrl}.`);
  }
  return fileURLToPath(pathToFileURL(dirname(manifest)));
}
