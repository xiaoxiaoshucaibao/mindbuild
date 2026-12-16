import figlet from "figlet";
import { expect, test } from "vite-plus/test";
import { paintBrandBanner } from "../../../src/shared/brand-banner.ts";
import { BRAND_NAME, BRAND_TAGLINE } from "../../../src/shared/constants.ts";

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

function withColumns(columns: number, read: () => string): string {
  const previous = process.stdout.columns;
  process.stdout.columns = columns;

  try {
    return read();
  } finally {
    process.stdout.columns = previous;
  }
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

test("auto mode renders figlet from name and places the tagline on the next line", () => {
  const banner = withColumns(200, () => paintBrandBanner("Hi", { tagline: "there" }));
  const text = plain(banner);

  expect(text).toBe(`${renderedArt("Hi")}\nthere`);
  expect(text.startsWith("\n")).toBe(false);
  expect(text.endsWith("\n")).toBe(false);
});

test("auto mode falls back to one plain line when the terminal is narrower than the art", () => {
  const banner = withColumns(40, () => paintBrandBanner(BRAND_NAME, { tagline: BRAND_TAGLINE }));

  expect(plain(banner)).toBe(`${BRAND_NAME} ${BRAND_TAGLINE}`);
  expect(banner.includes("\n")).toBe(false);
});

test("auto mode keeps figlet when the terminal width is unknown", () => {
  const banner = withColumns(0, () => paintBrandBanner(BRAND_NAME, { tagline: BRAND_TAGLINE }));
  const text = plain(banner);

  expect(text).toBe(`${renderedArt(BRAND_NAME)}\n${BRAND_TAGLINE}`);
  expect(text.split("\n").every((line) => line.trim() !== "")).toBe(true);
});

test("plain mode prints the small text even when the art would fit", () => {
  const banner = withColumns(200, () =>
    paintBrandBanner(BRAND_NAME, { tagline: BRAND_TAGLINE, mode: "plain" }),
  );

  expect(plain(banner)).toBe(`${BRAND_NAME} ${BRAND_TAGLINE}`);
  expect(banner.includes("╭")).toBe(false);
});

test("omitted tagline prints only the art", () => {
  const banner = withColumns(200, () => paintBrandBanner("Hi"));

  expect(plain(banner)).toBe(renderedArt("Hi"));
  expect(banner.endsWith("\n")).toBe(false);
});
