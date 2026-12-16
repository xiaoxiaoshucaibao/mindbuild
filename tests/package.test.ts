import corePackageJson from "@mindbuild/core/package.json" with { type: "json" };
import { findMinimumForRange, normalize } from "verkit";
import { expect, test } from "vite-plus/test";
import packageJson from "../package.json" with { type: "json" };

test("engines.node is the minimum version of the installed @mindbuild/core package's engines.node", () => {
  const nodeEngine = packageJson.engines.node;
  const coreNodeEngine = corePackageJson.engines.node;
  const minimum = findMinimumForRange(coreNodeEngine);

  expect(nodeEngine).toBeTypeOf("string");
  expect(coreNodeEngine).toBeTypeOf("string");
  expect(minimum).not.toBeNull();
  expect(nodeEngine).toBe(minimum ? normalize(minimum) : minimum);
});
