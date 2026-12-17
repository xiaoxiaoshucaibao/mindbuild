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
});
