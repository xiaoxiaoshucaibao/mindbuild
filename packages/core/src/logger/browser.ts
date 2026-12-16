import { createConsola } from "consola/browser";
import { createHub } from "./hub.ts";
import type { Logger, LoggerOptions } from "./hub.ts";

export type {
  LogEvent,
  LogInterceptor,
  LogLevel,
  LogSelector,
  Logger,
  LoggerOptions,
} from "./hub.ts";

export { LogLevels } from "consola/browser";

export function createLogger(options?: LoggerOptions): Logger {
  return createHub(
    createConsola(options?.level === undefined ? {} : { level: options.level }),
    options?.brand,
  );
}
