import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import {
  assertConfigured,
  configuredPath,
  NotConfiguredError,
  writeConfigured,
} from "../../../src/cli/configured-marker.ts";
import { CORE_PACKAGE_VERSION } from "../../../src/shared/constants.ts";
import { createTempDirectory } from "../../support/temp-directory.ts";

const EXECUTED_AT = new Date("2026-12-14T00:00:00.000Z");

test("writeConfigured stores the package version and execution time", () => {
  const cwd = createTempDirectory("configured");
  try {
    writeConfigured(cwd, EXECUTED_AT);

    expect(configuredPath(cwd)).toBe(join(cwd, ".mindbuild", "_", "marker.json"));
    expect(readFileSync(configuredPath(cwd), "utf8")).toBe(
      `${JSON.stringify({ version: CORE_PACKAGE_VERSION, executedAt: "2026-12-14T00:00:00.000Z" }, undefined, 2)}\n`,
    );
    expect(() => assertConfigured(cwd)).not.toThrow();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("assertConfigured rethrows when the marker path is a directory", () => {
  const cwd = createTempDirectory("configured");
  try {
    mkdirSync(configuredPath(cwd), { recursive: true });
    expect(() => assertConfigured(cwd)).toThrow(expect.objectContaining({ code: "EISDIR" }));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("assertConfigured rejects a missing marker", () => {
  const cwd = createTempDirectory("configured");
  try {
    expect(() => assertConfigured(cwd)).toThrow(new NotConfiguredError());
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("assertConfigured rejects a marker that is not the current record", () => {
  const cwd = createTempDirectory("configured");
  try {
    writeConfigured(cwd, EXECUTED_AT);
    const cases = [
      "{",
      JSON.stringify({ version: CORE_PACKAGE_VERSION }),
      JSON.stringify({ version: "9.9.9", executedAt: "2026-12-14T00:00:00.000Z" }),
      JSON.stringify({
        version: CORE_PACKAGE_VERSION,
        executedAt: "2026-12-14T00:00:00.000Z",
        extra: true,
      }),
    ];
    for (const contents of cases) {
      writeFileSync(configuredPath(cwd), contents);
      expect(() => assertConfigured(cwd)).toThrow(new NotConfiguredError());
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
