import { CommanderError } from "@commander-js/extra-typings";
import { expect, test } from "vite-plus/test";
import { CORE_COMMAND_NAME } from "../../../src/cli/constants.ts";
import { createProgram } from "../../../src/cli/program.ts";
import { CORE_PACKAGE_DESCRIPTION, CORE_PACKAGE_VERSION } from "../../../src/shared/constants.ts";

async function parseProgram(args: ReadonlyArray<string>) {
  let stdout = "";
  let stderr = "";
  const program = createProgram();
  program.exitOverride();
  program.configureOutput({
    writeOut(text) {
      stdout += text;
    },
    writeErr(text) {
      stderr += text;
    },
  });

  try {
    await program.parseAsync(["node", CORE_COMMAND_NAME, ...args]);
  } catch (error) {
    if (!(error instanceof CommanderError)) {
      throw error;
    }
    return { stdout, stderr, error };
  }
  return { stdout, stderr, error: undefined };
}

function visible(text: string): string {
  let result = "";
  let index = 0;

  while (index < text.length) {
    if (text.charCodeAt(index) !== 0x1b) {
      result += text[index] ?? "";
      index += 1;
      continue;
    }

    const end = text.indexOf("m", index);
    if (end === -1) {
      break;
    }

    index = end + 1;
  }

  return result.replaceAll(/\s+/g, " ");
}

test("mind --version prints the package version", async () => {
  const result = await parseProgram(["--version"]);

  expect(result.error?.code).toBe("commander.version");
  expect(result.error?.exitCode).toBe(0);
  expect(result.stdout).toBe(`${CORE_PACKAGE_VERSION}\n`);
});

test("mind without a command shows mind help", async () => {
  const result = await parseProgram([]);

  expect(result.error?.code).toBe("commander.help");
  expect(result.error?.exitCode).toBe(1);
  expect(result.stderr).toContain("mind");
  expect(result.stderr).toContain("dsh");
  expect(result.stderr).not.toContain("--profile <name> is required");
});

test("mind --help lists config, dsh, and the package description", async () => {
  const result = await parseProgram(["--help"]);

  expect(result.error?.code).toBe("commander.helpDisplayed");
  expect(result.error?.exitCode).toBe(0);
  expect(result.stdout).toContain("mind");
  expect(result.stdout).toContain("config");
  expect(result.stdout).toContain("dsh");
  expect(visible(result.stdout)).toContain(CORE_PACKAGE_DESCRIPTION);
});

test("an unknown mind command is rejected", async () => {
  const result = await parseProgram(["web"]);

  expect(result.error?.code).toBe("commander.unknownCommand");
  expect(result.error?.exitCode).toBe(1);
  expect(result.stderr).toContain("web");
});
