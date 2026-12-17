import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vite-plus/test";
import { createTempDirectory } from "../support/temp-directory.ts";

const PACKAGE_DIRECTORY = fileURLToPath(new URL("../..", import.meta.url));
const NOT_CONFIGURED = "This project is not configured. Did you forget to run `... mind config`?";

function runMind(cwd: string, args: ReadonlyArray<string>) {
  return new Promise<{ exitCode: number | null; stdout: string; stderr: string }>(
    (resolve, reject) => {
      const child = spawn(process.execPath, [join(PACKAGE_DIRECTORY, "src", "bin.ts"), ...args], {
        cwd,
      });
      let stdout = "";
      let stderr = "";
      child.stdout.setEncoding("utf8");
      child.stderr.setEncoding("utf8");
      child.stdout.on("data", (chunk: string) => {
        stdout += chunk;
      });
      child.stderr.on("data", (chunk: string) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (exitCode) => {
        resolve({ exitCode, stdout, stderr });
      });
    },
  );
}

test("mind dsh reports a missing marker on stderr without a stack and exits 1", async () => {
  const cwd = createTempDirectory("bin");
  try {
    const result = await runMind(cwd, ["dsh", "web"]);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain(`[error] [mindbuild:core:mind:dsh] ${NOT_CONFIGURED}`);
    expect(result.stderr).not.toContain("at runDSH");
    expect(result.stdout).not.toContain(NOT_CONFIGURED);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
