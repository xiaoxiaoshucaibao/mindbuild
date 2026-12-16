import type { Command } from "@commander-js/extra-typings";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { runCli } from "@deepseek-ai/dsh/lib/bin.js";
import { z } from "zod";
import { assertConfigured, NotConfiguredError, writeConfigured } from "../configured-marker.ts";
import { CONFIG_COMMAND_NAME, DSH_COMMAND_NAME } from "../constants.ts";
import { CORE_HOME, DSH_HOME_PATH } from "../paths.ts";
import { packageRoot } from "../package-root.ts";
import { restoreEnv } from "../restore-env.ts";
import { CORE_PACKAGE_NAME } from "../../shared/constants.ts";

export const CORE_HOME_GITIGNORE = ["*"].join("\n") + "\n";

export function ensureCoreHome(cwd = process.cwd()) {
  const home = resolve(cwd, CORE_HOME);
  mkdirSync(home, { recursive: true });
  writeFileSync(join(home, ".gitignore"), CORE_HOME_GITIGNORE);
}

function configurationIsCurrent(cwd: string): boolean {
  try {
    assertConfigured(cwd);
    return true;
  } catch (error) {
    if (error instanceof NotConfiguredError) {
      return false;
    }
    throw error;
  }
}

function webBundleAlreadyInstalled(cwd: string): boolean {
  if (!configurationIsCurrent(cwd)) {
    return false;
  }
  const profilePath = resolve(cwd, DSH_HOME_PATH, "profiles", "web", "package.json");
  if (!existsSync(profilePath)) {
    return false;
  }
  const profileManifestSchema = z.object({
    dependencies: z.object({ [CORE_PACKAGE_NAME]: z.string() }).catchall(z.string()),
  });
  const profileJson = JSON.parse(readFileSync(profilePath, "utf8")) as unknown;
  return profileManifestSchema.safeParse(profileJson).success;
}

async function installWebBundle(cwd: string, run: () => Promise<void>) {
  if (webBundleAlreadyInstalled(cwd)) {
    return;
  }
  const previousArgv = process.argv;
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = resolve(cwd, DSH_HOME_PATH);
  process.argv = [
    process.argv[0],
    process.argv[1],
    "plugin",
    "--profile",
    "web",
    "add",
    `link:${packageRoot().replaceAll("\\", "/")}`,
  ];
  process.exitCode = undefined;
  try {
    await run();
    if (process.exitCode) {
      throw new Error(`The dsh plugin add for the web profile exited with ${process.exitCode}.`);
    }
  } finally {
    process.argv = previousArgv;
    restoreEnv("DSH_HOME", previousHome);
  }
}

export async function configureCore(cwd = process.cwd(), run: () => Promise<void> = runCli) {
  ensureCoreHome(cwd);
  await installWebBundle(cwd, run);
  writeConfigured(cwd);
}

export function registerConfig(program: Command): void {
  program
    .command(CONFIG_COMMAND_NAME)
    .description(
      `Configure the ${CORE_HOME} directory and the ${DSH_COMMAND_NAME} runtime environment`,
    )
    .action(async () => {
      await configureCore();
    });
}
