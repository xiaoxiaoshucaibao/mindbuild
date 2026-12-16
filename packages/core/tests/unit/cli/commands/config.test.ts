import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vite-plus/test";
import { configureCore, ensureCoreHome } from "../../../../src/cli/commands/config.ts";
import { writeConfigured } from "../../../../src/cli/configured-marker.ts";
import { CORE_PACKAGE_NAME, CORE_PACKAGE_VERSION } from "../../../../src/shared/constants.ts";
import { createTempDirectory } from "../../../support/temp-directory.ts";

function recordProfile() {
  let profile: string | undefined;
  return {
    get profile() {
      return profile;
    },
    async run() {
      const index = process.argv.indexOf("--profile");
      profile = process.argv[index + 1];
    },
  };
}

function writeInstalledWebProfile(cwd: string) {
  const directory = join(cwd, ".mindbuild", ".dsh", "profiles", "web");
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    join(directory, "package.json"),
    `${JSON.stringify({ dependencies: { [CORE_PACKAGE_NAME]: CORE_PACKAGE_VERSION } })}\n`,
  );
}

test("ensureCoreHome writes the core home gitignore", () => {
  const cwd = createTempDirectory("config");
  try {
    ensureCoreHome(cwd);
    expect(readFileSync(join(cwd, ".mindbuild", ".gitignore"), "utf8")).toBe("*\n");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("configureCore runs plugin add for the web profile and writes the marker", async () => {
  const cwd = createTempDirectory("config");
  const previousArgv = process.argv;
  const previousDSHHome = process.env.DSH_HOME;
  const packageDirectory = dirname(
    fileURLToPath(new URL("../../../../package.json", import.meta.url)),
  );
  try {
    await configureCore(cwd, async () => {
      expect(process.argv.slice(2)).toEqual([
        "plugin",
        "--profile",
        "web",
        "add",
        `link:${packageDirectory.replaceAll("\\", "/")}`,
      ]);
      expect(process.env.DSH_HOME).toBe(resolve(cwd, ".mindbuild", ".dsh"));
    });

    expect(process.argv).toBe(previousArgv);
    expect(process.env.DSH_HOME).toBe(previousDSHHome);
    expect(existsSync(join(cwd, ".mindbuild", "_", "marker.json"))).toBe(true);
    expect(readFileSync(join(cwd, ".mindbuild", ".gitignore"), "utf8")).toBe("*\n");
  } finally {
    process.argv = previousArgv;
    if (previousDSHHome === undefined) {
      delete process.env.DSH_HOME;
    } else {
      process.env.DSH_HOME = previousDSHHome;
    }
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("configureCore runs plugin add when web does not depend on the package", async () => {
  const cwd = createTempDirectory("config");
  const previousArgv = process.argv;
  const previousDSHHome = process.env.DSH_HOME;
  const recorded = recordProfile();
  try {
    const directory = join(cwd, ".mindbuild", ".dsh", "profiles", "web");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "package.json"), `${JSON.stringify({ dependencies: {} })}\n`);
    writeConfigured(cwd);

    await configureCore(cwd, recorded.run);

    expect(recorded.profile).toBe("web");
  } finally {
    process.argv = previousArgv;
    if (previousDSHHome === undefined) {
      delete process.env.DSH_HOME;
    } else {
      process.env.DSH_HOME = previousDSHHome;
    }
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("configureCore skips web when the marker is current and the profile records the package", async () => {
  const cwd = createTempDirectory("config");
  const previousArgv = process.argv;
  const recorded = recordProfile();
  try {
    writeInstalledWebProfile(cwd);
    writeConfigured(cwd);

    await configureCore(cwd, recorded.run);

    expect(recorded.profile).toBeUndefined();
  } finally {
    process.argv = previousArgv;
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("configureCore runs plugin add when the marker version is not current", async () => {
  const cwd = createTempDirectory("config");
  const previousArgv = process.argv;
  const previousDSHHome = process.env.DSH_HOME;
  const recorded = recordProfile();
  try {
    writeInstalledWebProfile(cwd);
    const markerDirectory = join(cwd, ".mindbuild", "_");
    mkdirSync(markerDirectory, { recursive: true });
    writeFileSync(
      join(markerDirectory, "marker.json"),
      `${JSON.stringify({ version: "9.9.9", executedAt: "2026-12-14T00:00:00.000Z" })}\n`,
    );

    await configureCore(cwd, recorded.run);

    expect(recorded.profile).toBe("web");
    expect(JSON.parse(readFileSync(join(markerDirectory, "marker.json"), "utf8"))).toMatchObject({
      version: CORE_PACKAGE_VERSION,
    });
  } finally {
    process.argv = previousArgv;
    if (previousDSHHome === undefined) {
      delete process.env.DSH_HOME;
    } else {
      process.env.DSH_HOME = previousDSHHome;
    }
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("configureCore leaves the project unconfigured when plugin add fails", async () => {
  const cwd = createTempDirectory("config");
  const previousArgv = process.argv;
  const previousDSHHome = process.env.DSH_HOME;
  const previousExitCode = process.exitCode;
  try {
    await expect(
      configureCore(cwd, async () => {
        process.exitCode = 1;
      }),
    ).rejects.toThrow(new Error("The dsh plugin add for the web profile exited with 1."));
    expect(process.argv).toBe(previousArgv);
    expect(process.env.DSH_HOME).toBe(previousDSHHome);
    expect(process.exitCode).toBe(1);
    expect(existsSync(join(cwd, ".mindbuild", "_", "marker.json"))).toBe(false);
  } finally {
    process.exitCode = previousExitCode;
    rmSync(cwd, { recursive: true, force: true });
  }
});
