import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import { CORE_PACKAGE_VERSION } from "../shared/constants.ts";
import { MARKER_PATH } from "./paths.ts";

const configuredRecordSchema = z.strictObject({
  version: z.literal(CORE_PACKAGE_VERSION),
  executedAt: z.string(),
});

const NOT_CONFIGURED = "This project is not configured. Did you forget to run `... mind config`?";

export class NotConfiguredError extends Error {
  constructor() {
    super(NOT_CONFIGURED);
    this.name = "NotConfiguredError";
  }
}

export function configuredPath(cwd = process.cwd()): string {
  return resolve(cwd, MARKER_PATH);
}

export function writeConfigured(cwd = process.cwd(), executedAt = new Date()): void {
  const path = configuredPath(cwd);
  mkdirSync(dirname(path), { recursive: true });
  const record = configuredRecordSchema.parse({
    version: CORE_PACKAGE_VERSION,
    executedAt: executedAt.toISOString(),
  });
  writeFileSync(path, `${JSON.stringify(record, undefined, 2)}\n`);
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export function assertConfigured(cwd = process.cwd()): void {
  let source: string;
  try {
    source = readFileSync(configuredPath(cwd), "utf8");
  } catch (error) {
    if (isMissingFile(error)) {
      throw new NotConfiguredError();
    }
    throw error;
  }
  let json: unknown;
  try {
    json = JSON.parse(source) as unknown;
  } catch {
    throw new NotConfiguredError();
  }
  if (!configuredRecordSchema.safeParse(json).success) {
    throw new NotConfiguredError();
  }
}
