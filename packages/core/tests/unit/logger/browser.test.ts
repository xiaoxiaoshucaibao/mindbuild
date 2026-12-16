import { expect, test } from "vite-plus/test";
import { createLogger } from "../../../src/logger/browser.ts";
import type { LogEvent } from "../../../src/logger/browser.ts";

test("the browser logger delivers intercepted logs", () => {
  const events: Array<LogEvent> = [];
  const error = console.error;
  console.error = () => {};

  try {
    const log = createLogger({ brand: "acme" });
    log.intercept("error", (event) => {
      events.push(event);
    });
    log.withTag("dsh").error("marker missing");
  } finally {
    console.error = error;
  }

  expect(events).toEqual([{ level: "error", tag: "acme:dsh", args: ["marker missing"] }]);
});
