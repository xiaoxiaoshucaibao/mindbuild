import { expect, test } from "vite-plus/test";
import { createLogger, LogLevels } from "../../../src/logger/node.ts";
import type { LogEvent } from "../../../src/logger/node.ts";

function silence(run: () => void) {
  const stdout = process.stdout.write;
  const stderr = process.stderr.write;
  process.stdout.write = () => true;
  process.stderr.write = () => true;
  try {
    run();
  } finally {
    process.stdout.write = stdout;
    process.stderr.write = stderr;
  }
}

test("an error interceptor receives child logs and skips other levels", () => {
  const events: Array<LogEvent> = [];
  const log = createLogger({ brand: "acme" });
  log.intercept("error", (event) => {
    events.push(event);
  });

  silence(() => {
    log.withTag("dsh").info("ready");
    log.withTag("dsh").error("marker missing");
  });

  expect(events).toEqual([{ level: "error", tag: "acme:dsh", args: ["marker missing"] }]);
});

test("removing an interceptor stops later logs", () => {
  const events: Array<LogEvent> = [];
  const log = createLogger({ brand: "acme" });
  const stop = log.intercept("error", (event) => {
    events.push(event);
  });

  silence(() => {
    log.error("first");
    stop();
    log.error("second");
  });

  expect(events).toEqual([{ level: "error", tag: "acme", args: ["first"] }]);
});

test("the default level omits debug and info", () => {
  const previousDebug = process.env.DEBUG;
  const previousLevel = process.env.CONSOLA_LEVEL;
  delete process.env.DEBUG;
  delete process.env.CONSOLA_LEVEL;
  const levels: Array<LogEvent["level"]> = [];
  try {
    const log = createLogger();
    log.intercept("*", (event) => {
      levels.push(event.level);
    });

    silence(() => {
      log.debug("debug");
      log.info("info");
      log.warn("warn");
      log.error("error");
    });

    expect(levels).toEqual(["warn", "error"]);
  } finally {
    if (previousDebug === undefined) {
      delete process.env.DEBUG;
    } else {
      process.env.DEBUG = previousDebug;
    }
    if (previousLevel === undefined) {
      delete process.env.CONSOLA_LEVEL;
    } else {
      process.env.CONSOLA_LEVEL = previousLevel;
    }
  }
});

test("a star interceptor receives every level", () => {
  const levels: Array<LogEvent["level"]> = [];
  const log = createLogger({ level: LogLevels.debug });
  log.intercept("*", (event) => {
    levels.push(event.level);
  });

  silence(() => {
    log.debug("debug");
    log.info("info");
    log.warn("warn");
    log.error("error");
  });

  expect(levels).toEqual(["debug", "info", "warn", "error"]);
});

test("the node logger prints the injected brand and tag", () => {
  const chunks: Array<string> = [];
  const write = process.stderr.write;
  process.stderr.write = (chunk: string | Uint8Array) => {
    chunks.push(String(chunk));
    return true;
  };

  try {
    createLogger({ brand: "acme" }).withTag("dsh").error("marker missing");
  } finally {
    process.stderr.write = write;
  }

  const stderr = chunks.join("");
  expect(stderr).toContain("acme:dsh");
  expect(stderr).toContain("marker missing");
});
