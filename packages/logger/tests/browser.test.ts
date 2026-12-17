import { expect, test } from "vite-plus/test";
import { createLogger } from "../src/browser.ts";
import type { LogEvent } from "../src/browser.ts";

test("the browser logger delivers intercepted logs", () => {
  const events: Array<LogEvent> = [];
  const error = console.error;
  console.error = () => {};

  try {
    const log = createLogger("acme");
    log.intercept("error", (event) => {
      events.push(event);
    });
    log.withTag("dsh").error("marker missing");
  } finally {
    console.error = error;
  }

  expect(events).toEqual([{ level: "error", tag: "mindbuild:acme:dsh", args: ["marker missing"] }]);
});
