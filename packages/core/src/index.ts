import type { Context } from "@deepseek-ai/cordis";
import { welcomePlugin } from "./plugins/index.ts";
import { CORE_PACKAGE_NAME } from "./shared/constants.ts";

const plugins = [welcomePlugin];

export const name = CORE_PACKAGE_NAME;

export function apply(context: Context) {
  for (const plugin of plugins) {
    context.plugin(plugin);
  }
}
