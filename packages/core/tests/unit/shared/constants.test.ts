import { expect, test } from "vite-plus/test";
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  CORE_PACKAGE_DESCRIPTION,
} from "../../../src/shared/constants.ts";

test("BRAND_NAME and BRAND_TAGLINE join into the package description", () => {
  expect(`${BRAND_NAME} ${BRAND_TAGLINE}`).toBe(CORE_PACKAGE_DESCRIPTION);
});
