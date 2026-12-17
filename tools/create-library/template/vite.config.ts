import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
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
