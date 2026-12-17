import type { ConsolaInstance, LogObject, LogType } from "consola";

export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogSelector = LogLevel | "*";

export interface LogEvent {
  readonly level: LogLevel;
  readonly tag: string;
  readonly args: ReadonlyArray<unknown>;
}

export type LogInterceptor = (event: LogEvent) => void;

export interface LoggerOptions {
  readonly scope?: string;
  readonly level?: number;
}

type LogArgs = [unknown, ...Array<unknown>];

export interface Logger {
  debug(...args: LogArgs): void;
  info(...args: LogArgs): void;
  warn(...args: LogArgs): void;
  error(...args: LogArgs): void;
  withTag(tag: string): Logger;
  intercept(level: LogSelector, interceptor: LogInterceptor): () => void;
}

interface RegisteredInterceptor {
  readonly level: LogSelector;
  readonly intercept: LogInterceptor;
}

function isLogLevel(type: LogType): type is LogLevel {
  return type === "debug" || type === "info" || type === "warn" || type === "error";
}

function emit(instance: ConsolaInstance, level: LogLevel, args: LogArgs) {
  instance[level](...args);
}

function bind(instance: ConsolaInstance, interceptors: Array<RegisteredInterceptor>): Logger {
  return {
    debug(...args) {
      emit(instance, "debug", args);
    },
    info(...args) {
      emit(instance, "info", args);
    },
    warn(...args) {
      emit(instance, "warn", args);
    },
    error(...args) {
      emit(instance, "error", args);
    },
    withTag(tag) {
      return bind(instance.withTag(tag), interceptors);
    },
    intercept(level, interceptor) {
      const registered = { level, intercept: interceptor };
      interceptors.push(registered);
      return () => {
        const index = interceptors.indexOf(registered);
        if (index !== -1) {
          interceptors.splice(index, 1);
        }
      };
    },
  };
}

const BRAND = "mindbuild";

export function createHub(consola: ConsolaInstance, scope?: string): Logger {
  const branded = consola.withTag(BRAND);
  const root = scope === undefined ? branded : branded.withTag(scope);
  const interceptors: Array<RegisteredInterceptor> = [];
  root.addReporter({
    log(logObj: LogObject) {
      if (!isLogLevel(logObj.type)) {
        return;
      }
      const event = {
        level: logObj.type,
        tag: logObj.tag,
        args: logObj.args,
      };
      for (const registered of interceptors.slice()) {
        if (registered.level === "*" || registered.level === event.level) {
          registered.intercept(event);
        }
      }
    },
  });
  return bind(root, interceptors);
}
