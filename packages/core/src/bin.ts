#!/usr/bin/env node
import { runDSH } from "./cli/commands/dsh.ts";
import { NotConfiguredError } from "./cli/configured-marker.ts";
import { CORE_COMMAND_NAME, DSH_COMMAND_NAME } from "./cli/constants.ts";
import { createProgram } from "./cli/program.ts";
import { logger } from "./logger/node.ts";

const passthrough = {
  [DSH_COMMAND_NAME]: runDSH,
};

function isPassthrough(command: string | undefined): command is keyof typeof passthrough {
  return command !== undefined && Object.hasOwn(passthrough, command);
}

const command = process.argv[2];

try {
  if (isPassthrough(command)) {
    await passthrough[command](process.argv);
  } else {
    await createProgram().parseAsync(process.argv);
  }
} catch (error) {
  if (!(error instanceof NotConfiguredError)) {
    throw error;
  }
  logger(command === undefined ? CORE_COMMAND_NAME : `${CORE_COMMAND_NAME}:${command}`).error(
    error.message,
  );
  process.exitCode = 1;
}
