import { createLogger } from "../logger/node.ts";
import type { LogInterceptor, LogSelector } from "../logger/node.ts";

const hub = createLogger({ brand: "mindbuild" });

export function logger(tag: string) {
  return hub.withTag(tag);
}

export function intercept(level: LogSelector, interceptor: LogInterceptor) {
  return hub.intercept(level, interceptor);
}
