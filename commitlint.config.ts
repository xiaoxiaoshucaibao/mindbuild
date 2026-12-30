import type { UserConfig } from "@commitlint/types";
import { RuleConfigSeverity } from "@commitlint/types";

const config: UserConfig = {
  extends: ["@commitlint/config-conventional", "@commitlint/config-pnpm-scopes"],
  rules: {
    "scope-empty": [RuleConfigSeverity.Error, "never"],
  },
};

export default config;
