import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { Command } from "@commander-js/extra-typings";
import { expect, test } from "vite-plus/test";
import { NotConfiguredError, writeConfigured } from "../../../../src/cli/configured-marker.ts";
import { argvForDSH, registerDSH, runDSH } from "../../../../src/cli/commands/dsh.ts";
import { createTempDirectory } from "../../../support/temp-directory.ts";

function restoreEnv(name: "DSH_HOME" | "DSH_AGENTS_HOME", value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }
  process.env[name] = value;
}

test("runDSH rejects a project that has not been configured", async () => {
  const cwd = createTempDirectory("dsh");
  const previousCwd = process.cwd();
  try {
    process.chdir(cwd);
    await expect(runDSH(["node", "mind", "dsh", "web"])).rejects.toThrow(new NotConfiguredError());
  } finally {
    process.chdir(previousCwd);
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("argvForDSH drops the subcommand and keeps the rest", () => {
  expect(argvForDSH(["node", "mind", "dsh", "--", "--profile", "web", "--help"])).toEqual([
    "node",
    "mind",
    "--",
    "--profile",
    "web",
    "--help",
  ]);
});

test("runDSH replaces process.argv and isolates the harness home", async () => {
  const cwd = createTempDirectory("dsh");
  const previousCwd = process.cwd();
  const previousArgv = process.argv;
  const previousHome = process.env.DSH_HOME;
  const previousAgentsHome = process.env.DSH_AGENTS_HOME;
  let seen: Array<string> | undefined;
  try {
    process.chdir(cwd);
    writeConfigured(cwd);
    await runDSH(["node", "mind", "dsh", "web", "--no-open"], async () => {
      seen = [...process.argv];
      expect(process.env.DSH_HOME).toBe(resolve(".mindbuild", ".dsh"));
      expect(process.env.DSH_AGENTS_HOME).toBe(resolve(".agents"));
    });
    expect(process.argv).toBe(previousArgv);
    expect(process.env.DSH_HOME).toBe(previousHome);
    expect(process.env.DSH_AGENTS_HOME).toBe(previousAgentsHome);
  } finally {
    process.chdir(previousCwd);
    process.argv = previousArgv;
    restoreEnv("DSH_HOME", previousHome);
    restoreEnv("DSH_AGENTS_HOME", previousAgentsHome);
    rmSync(cwd, { recursive: true, force: true });
  }

  expect(seen).toEqual(["node", "mind", "web", "--no-open"]);
});

test("registerDSH rejects a direct commander invocation", async () => {
  const program = new Command();
  registerDSH(program);
  program.exitOverride();

  await expect(program.parseAsync(["node", "mind", "dsh"])).rejects.toThrow(
    new Error("The dsh command must be handled by the passthrough layer."),
  );
});
