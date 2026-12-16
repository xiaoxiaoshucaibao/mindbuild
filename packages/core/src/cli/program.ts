import { Command } from "@commander-js/extra-typings";
import { registerConfig } from "./commands/config.ts";
import { registerDSH } from "./commands/dsh.ts";
import { CORE_COMMAND_NAME } from "./constants.ts";
import { paintBrandBanner } from "../shared/brand-banner.ts";
import { BRAND_NAME, BRAND_TAGLINE, CORE_PACKAGE_VERSION } from "../shared/constants.ts";

export function createProgram() {
  const program = new Command()
    .name(CORE_COMMAND_NAME)
    .description(paintBrandBanner(BRAND_NAME, { tagline: BRAND_TAGLINE, mode: "plain" }))
    .version(CORE_PACKAGE_VERSION);

  registerConfig(program);
  registerDSH(program);

  return program;
}
