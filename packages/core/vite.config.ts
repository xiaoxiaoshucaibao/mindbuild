import { defineConfig } from "vite-plus";
import { CORE_COMMAND_NAME } from "./src/cli/constants.ts";

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/bin.ts"],
    dts: false,
    deps: {
      onlyBundle: [],
    },
    exports: {
      devExports: true,
      bin: {
        [CORE_COMMAND_NAME]: "./src/bin.ts",
      },
      exclude: ["bin"],
      customExports: {
        "./locale/*.json": "./locale/*.json",
        "./icon.svg": "./icon.svg",
      },
    },
  },
  run: {
    tasks: {
      build: "vp pack",
      dev: {
        command: "vp pack --watch",
        cache: false,
      },
      test: "vp test",
      check: "vp check",
    },
  },
});
