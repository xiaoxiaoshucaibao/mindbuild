import { basename } from "node:path";

const LIBRARY_DIRECTORY_NAMES = [/^[a-z0-9]+$/, /^[a-z0-9]+-[a-z0-9]+$/];

export function libraryNameFromDirectory(directory: string) {
  const name = basename(directory);
  if (!LIBRARY_DIRECTORY_NAMES.some((pattern) => pattern.test(name))) {
    throw new Error(`Invalid --directory "${directory}". Use a name like logger or my-lib.`);
  }
  return name;
}
