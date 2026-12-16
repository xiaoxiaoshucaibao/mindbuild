import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TEMP_ROOT_NAME = "mindbuild";

export function createTempDirectory(label: string): string {
  const root = join(tmpdir(), TEMP_ROOT_NAME);
  mkdirSync(root, { recursive: true });
  return mkdtempSync(join(root, `${label}-`));
}
