import { join } from "node:path";

export const CORE_HOME = ".mindbuild";
export const CORE_CLI_PRIVATE_DIR = "_";
export const CORE_DSH_DIR = ".dsh";

export const DSH_HOME_PATH = join(CORE_HOME, CORE_DSH_DIR);
export const DSH_AGENTS_HOME_PATH = ".agents";
export const MARKER_PATH = join(CORE_HOME, CORE_CLI_PRIVATE_DIR, "marker.json");
