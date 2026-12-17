import { expect, test } from "vite-plus/test";
import { libraryNameFromDirectory } from "../../src/library-directory.ts";

test("accepts a single name or hyphen-separated names", () => {
  expect(libraryNameFromDirectory("logger")).toBe("logger");
  expect(libraryNameFromDirectory("packages/my-lib")).toBe("my-lib");
});

test("rejects any other directory name", () => {
  for (const directory of ["My-Lib", "my_lib", "my.lib", "my-lib-extra", "-lib", "lib-"]) {
    expect(() => libraryNameFromDirectory(directory)).toThrow(/Invalid --directory/);
  }
});
