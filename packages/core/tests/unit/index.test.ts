import { expect, test } from "vite-plus/test";
import { name } from "../../src/index.ts";

test("name is @mindbuild/core", () => {
  expect(name).toBe("@mindbuild/core");
});
