import dshPackageJson from "@deepseek-ai/dsh/package.json" with { type: "json" };
import { expect, test } from "vite-plus/test";
import { z } from "zod";
import packageJson from "../package.json" with { type: "json" };

const DSH_VERSION = packageJson.dependencies["@deepseek-ai/dsh"];

test("@deepseek-ai/dsh dependency stays pinned to recheck whether shims/@deepseek-ai/dsh.d.ts should be removed", () => {
  expect(DSH_VERSION).toBe("0.3.0-rc.2");
});

test(`engines.dsh and dependencies["@deepseek-ai/dsh"] are the same string`, () => {
  const dshEngine = packageJson.engines.dsh;

  expect(dshEngine).toBeTypeOf("string");
  expect(DSH_VERSION).toBeTypeOf("string");
  expect(dshEngine).toBe(DSH_VERSION);
});

test("engines.node matches the installed @deepseek-ai/dsh package's engines.node", () => {
  const nodeEngine = packageJson.engines.node;
  const dshNodeEngine = dshPackageJson.engines.node;

  expect(nodeEngine).toBeTypeOf("string");
  expect(dshNodeEngine).toBeTypeOf("string");
  expect(nodeEngine).toBe(dshNodeEngine);
});

test("@deepseek-ai/dsh-* entries in dependency fields use the same version string as @deepseek-ai/dsh", () => {
  const dependencyRecordSchema = z.record(z.string(), z.string()).optional();
  const dependencyFieldsSchema = z.object({
    dependencies: dependencyRecordSchema,
    devDependencies: dependencyRecordSchema,
    peerDependencies: dependencyRecordSchema,
    optionalDependencies: dependencyRecordSchema,
  });

  const dependencyFields = dependencyFieldsSchema.parse(packageJson);

  for (const [field, dependencyRecord] of Object.entries(dependencyFields)) {
    if (dependencyRecord === undefined) {
      continue;
    }

    for (const [packageName, packageVersion] of Object.entries(dependencyRecord)) {
      if (!packageName.startsWith("@deepseek-ai/dsh-")) {
        continue;
      }

      expect([field, packageName, packageVersion]).toEqual([field, packageName, DSH_VERSION]);
    }
  }
});
