import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, test } from "vite-plus/test";
import { packageRoot } from "../../../src/cli/package-root.ts";
import { createTempDirectory } from "../../support/temp-directory.ts";

test("packageRoot is this package directory without a Windows device prefix", () => {
  const root = packageRoot();

  expect(root.startsWith("\\\\?\\")).toBe(false);
  expect(root).toBe(dirname(fileURLToPath(new URL("../../../package.json", import.meta.url))));
  expect(JSON.parse(readFileSync(join(root, "package.json"), "utf8")).name).toBe("@mindbuild/core");
});

test("packageRoot throws the module URL when package.json cannot be found", () => {
  const directory = createTempDirectory("package-root");
  const modulePath = join(directory, "missing.mjs");
  const moduleUrl = pathToFileURL(modulePath).href;
  writeFileSync(modulePath, "");
  try {
    expect(() => packageRoot(moduleUrl)).toThrow(
      `Could not find the package root from ${moduleUrl}.`,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
