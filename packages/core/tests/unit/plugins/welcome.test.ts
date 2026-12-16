import { Context } from "@deepseek-ai/cordis";
import type { AppReady } from "@deepseek-ai/dsh-cmdline";
import figlet from "figlet";
import { expect, test } from "vite-plus/test";
import { apply } from "../../../src/index.ts";
import { welcomePlugin } from "../../../src/plugins/index.ts";

const BRAND_NAME = "MindBuild";
const BRAND_TAGLINE = "is an AI coding agent that keeps working with you to build what you want.";

function createAppReady(): { service: AppReady; commit(): void } {
  let ready = false;
  const listeners = new Set<() => void>();

  return {
    service: {
      onReady(listener) {
        if (ready) {
          listener();
          return () => {};
        }

        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    },
    commit() {
      if (ready) {
        return;
      }

      ready = true;
      for (const listener of listeners) {
        listener();
      }
      listeners.clear();
    },
  };
}

function captureStdout(): { chunks: Array<string>; restore(): void } {
  const chunks: Array<string> = [];
  const write = process.stdout.write;
  process.stdout.write = (chunk: string | Uint8Array) => {
    chunks.push(String(chunk));
    return true;
  };

  return {
    chunks,
    restore() {
      process.stdout.write = write;
    },
  };
}

function nextTick(): Promise<void> {
  return new Promise((resolve) => {
    setImmediate(resolve);
  });
}

function plain(text: string): string {
  let result = "";
  let index = 0;

  while (index < text.length) {
    if (text[index] !== "\u001b") {
      result += text[index] ?? "";
      index += 1;
      continue;
    }

    const end = text.indexOf("m", index);
    if (end === -1) {
      break;
    }

    index = end + 1;
  }

  return result;
}

function renderedArt(name: string): string {
  const lines = figlet
    .textSync(name, {
      font: "Linguaholic Rounded",
      horizontalLayout: "full",
    })
    .split("\n");
  let start = 0;
  let end = lines.length;

  while (start < end && lines[start]?.trim() === "") {
    start += 1;
  }

  while (end > start && lines[end - 1]?.trim() === "") {
    end -= 1;
  }

  return lines.slice(start, end).join("\n");
}

test("apply writes the brand banner only after appReady commits", async () => {
  const ready = createAppReady();
  const context = new Context();
  context.provide("appReady", ready.service);

  const stdout = captureStdout();
  const columns = process.stdout.columns;
  process.stdout.columns = 200;

  try {
    apply(context);
    await nextTick();

    expect(stdout.chunks).toEqual([]);

    ready.commit();

    expect(plain(stdout.chunks.join(""))).toBe(
      `\n${renderedArt(BRAND_NAME)}\n${BRAND_TAGLINE}\n\n`,
    );
  } finally {
    process.stdout.columns = columns;
    stdout.restore();
  }
});

test("welcome writes nothing when disposed before appReady commits", async () => {
  const ready = createAppReady();
  const context = new Context();
  context.provide("appReady", ready.service);

  const fiber = context.plugin(welcomePlugin);
  await fiber;

  const stdout = captureStdout();

  try {
    await fiber.dispose();
    ready.commit();

    expect(stdout.chunks).toEqual([]);
  } finally {
    stdout.restore();
  }
});

test("welcome throws when appReady is missing", async () => {
  const context = new Context();
  context.provide("appReady", undefined);

  await expect(context.plugin(welcomePlugin)).rejects.toThrow(
    "Welcome requires the dsh profile launcher.",
  );
});
