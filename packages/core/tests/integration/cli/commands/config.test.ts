import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { z } from "zod";
import { createProgram } from "../../../../src/cli/program.ts";
import { CORE_PACKAGE_NAME, CORE_PACKAGE_VERSION } from "../../../../src/shared/constants.ts";
import { createTempDirectory } from "../../../support/temp-directory.ts";

const markerRecordSchema = z.strictObject({
  version: z.string(),
  executedAt: z.string(),
});

test("mind config rewrites the current marker when web already includes the package", async () => {
  const cwd = createTempDirectory("config");
  const previousCwd = process.cwd();
  try {
    const directory = join(cwd, ".mindbuild", ".dsh", "profiles", "web");
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      join(directory, "package.json"),
      `${JSON.stringify({ dependencies: { [CORE_PACKAGE_NAME]: CORE_PACKAGE_VERSION } })}\n`,
    );
    const previousExecutedAt = "2020-01-01T00:00:00.000Z";
    const markerDirectory = join(cwd, ".mindbuild", "_");
    mkdirSync(markerDirectory, { recursive: true });
    writeFileSync(
      join(markerDirectory, "marker.json"),
      `${JSON.stringify({ version: CORE_PACKAGE_VERSION, executedAt: previousExecutedAt }, undefined, 2)}\n`,
    );
    process.chdir(cwd);
    const program = createProgram();
    program.exitOverride();

    await program.parseAsync(["node", "mind", "config"]);

    const marker = markerRecordSchema.parse(
      JSON.parse(readFileSync(join(cwd, ".mindbuild", "_", "marker.json"), "utf8")) as unknown,
    );
    expect(marker.version).toBe(CORE_PACKAGE_VERSION);
    expect(marker.executedAt).not.toBe(previousExecutedAt);
    expect(Object.keys(marker).sort()).toEqual(["executedAt", "version"]);
  } finally {
    process.chdir(previousCwd);
    rmSync(cwd, { recursive: true, force: true });
  }
});
