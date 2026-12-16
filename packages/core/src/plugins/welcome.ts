import type { Context } from "@deepseek-ai/cordis";
import { paintBrandBanner } from "../shared/brand-banner.ts";
import { BRAND_NAME, BRAND_TAGLINE } from "../shared/constants.ts";

export const name = "welcome";

export const inject = ["appReady"];

export function apply(context: Context) {
  const ready = context.get("appReady");
  if (ready === undefined) {
    throw new Error("Welcome requires the dsh profile launcher.");
  }

  context.effect(() => {
    const cancel = ready.onReady(() => {
      process.stdout.write(
        ["", paintBrandBanner(BRAND_NAME, { tagline: BRAND_TAGLINE }), "", ""].join("\n"),
      );
    });

    return () => {
      cancel();
    };
  });
}
