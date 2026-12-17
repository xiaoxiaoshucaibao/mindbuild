import { expect, test } from "vite-plus/test";
import type { LogEvent } from "@mindbuild/logger/node";
import { intercept, logger } from "../../../src/logger/node.ts";

test("intercept receives tagged errors from the app logger", () => {
  const events: Array<LogEvent> = [];
  const stop = intercept("error", (event) => {
    events.push(event);
  });
  const write = process.stderr.write;
  process.stderr.write = () => true;
  try {
    logger("mind").error("marker missing");
    logger("mind:dsh").info("ready");
    stop();
    logger("mind").error("after");
  } finally {
    process.stderr.write = write;
  }

  expect(events).toEqual([
    { level: "error", tag: "mindbuild:core:mind", args: ["marker missing"] },
  ]);
});
