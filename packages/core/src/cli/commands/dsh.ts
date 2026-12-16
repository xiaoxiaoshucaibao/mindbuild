import type { Command } from "@commander-js/extra-typings";
import { resolve } from "node:path";
import { runCli } from "@deepseek-ai/dsh/lib/bin.js";
import { assertConfigured } from "../configured-marker.ts";
import { DSH_COMMAND_NAME } from "../constants.ts";
import { DSH_AGENTS_HOME_PATH, DSH_HOME_PATH } from "../paths.ts";
import { restoreEnv } from "../restore-env.ts";

/**
 * Remove the leading command token. `@deepseek-ai/dsh`'s `runCli` reads
 * `process.argv` and would use that token as the profile name.
 */
export function argvForDSH(argv: ReadonlyArray<string>): Array<string> {
  const [node, script, command, ...rest] = argv;
  if (command !== DSH_COMMAND_NAME) {
    throw new Error(`Expected the ${DSH_COMMAND_NAME} subcommand.`);
  }
  return [node, script, ...rest];
}

export async function runDSH(
  argv: ReadonlyArray<string>,
  run: () => Promise<void> = runCli,
): Promise<void> {
  assertConfigured();
  const previousArgv = process.argv;
  const previousHome = process.env.DSH_HOME;
  const previousAgentsHome = process.env.DSH_AGENTS_HOME;
  process.argv = argvForDSH(argv);
  process.env.DSH_HOME = resolve(DSH_HOME_PATH);
  process.env.DSH_AGENTS_HOME = resolve(DSH_AGENTS_HOME_PATH);
  try {
    await run();
  } finally {
    process.argv = previousArgv;
    restoreEnv("DSH_HOME", previousHome);
    restoreEnv("DSH_AGENTS_HOME", previousAgentsHome);
  }
}

export function registerDSH(program: Command): void {
  program
    .command(`${DSH_COMMAND_NAME} [args...]`)
    .description(`Forward the remaining arguments to ${DSH_COMMAND_NAME}`)
    .action(() => {
      throw new Error(`The ${DSH_COMMAND_NAME} command must be handled by the passthrough layer.`);
    });
}
