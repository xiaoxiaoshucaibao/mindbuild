import vitePlusPackageJson from "vite-plus/package.json" with { type: "json" };
import { expect, test } from "vite-plus/test";

test("vite-plus stays pinned to recheck whether src/link-installed-vite-plus.ts should be removed", () => {
  expect(vitePlusPackageJson.version).toBe("1.10.0");
});
