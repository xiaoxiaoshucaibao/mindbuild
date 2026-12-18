import { defineConfig } from "vite-plus";

export default defineConfig({
  run: {
    tasks: {
      test: "vp test",
      dev: {
        command: "node bin/index.ts",
        cache: false,
      },
    },
  },
});
