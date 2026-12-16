import { expect, test } from "vite-plus/test";
import { intercept, logger } from "../../../src/cli/logger.ts";
import type { LogEvent } from "../../../src/logger/node.ts";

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

  expect(events).toEqual([{ level: "error", tag: "mindbuild:mind", args: ["marker missing"] }]);
});
