import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  create: {
    templates: [
      {
        name: "MindBuild Create Library",
        description: "Create mindbuild libraries.",
        template: "./tools/create-library",
      },
    ],
  },
  test: {
    slowTestThreshold: 600,
  },
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: cloudflare.ignorePatterns,
    options: { typeCheck: true },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "no-console": ["error", { allow: ["error"] }],
      "typescript/no-non-null-assertion": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
  },
  run: {
    tasks: {
      agent: {
        command: "mind dsh --profile web",
        cache: false,
      },
      ready: ["vp check", "vp test", "vp run -r build"],
    },
  },
});
