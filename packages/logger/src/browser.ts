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

export function createLogger(scopeOrOptions?: string | LoggerOptions): Logger {
  const options = typeof scopeOrOptions === "string" ? { scope: scopeOrOptions } : scopeOrOptions;
  return createHub(
    createConsola(options?.level === undefined ? {} : { level: options.level }),
    options?.scope,
  );
}
