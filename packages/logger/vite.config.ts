import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/node.ts", "src/browser.ts"],
    dts: {
      generator: "tsrs",
    },
    deps: {
      onlyBundle: [],
    },
    exports: {
      devExports: true,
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
