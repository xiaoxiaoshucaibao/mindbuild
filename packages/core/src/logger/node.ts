import { createLogger } from "@mindbuild/logger/node";
import type { LogInterceptor, LogSelector } from "@mindbuild/logger/node";

const hub = createLogger("core");

export function logger(tag: string) {
  return hub.withTag(tag);
}

export function intercept(level: LogSelector, interceptor: LogInterceptor) {
  return hub.intercept(level, interceptor);
}
