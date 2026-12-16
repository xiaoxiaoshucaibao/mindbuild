import figlet from "figlet";
import gradient from "gradient-string";

/** Deepest blue on the left, lightest blue on the right. Both come from icon.svg. */
const brandGradient = gradient(
  [
    { color: "#5673EA", pos: 0 },
    { color: "#7EC1FE", pos: 1 },
  ],
  { interpolation: "rgb" },
);

/** Lightest purple on the left, deepest purple on the right. Both come from icon.svg. */
const taglineGradient = gradient(
  [
    { color: "#D4BDE3", pos: 0 },
    { color: "#B368E5", pos: 1 },
  ],
  { interpolation: "rgb" },
);

export interface BrandBannerOptions {
  tagline?: string;
  mode?: "auto" | "plain";
}

function withoutBlankEdges(text: string): string {
  const lines = text.split("\n");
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

function visibleWidth(text: string): number {
  if (text === "") {
    return 0;
  }

  return Math.max(...text.split("\n").map((line) => line.trimEnd().length));
}

function terminalFits(text: string): boolean {
  const columns = process.stdout.columns;
  if (typeof columns !== "number" || columns <= 0) {
    return true;
  }

  return visibleWidth(text) <= columns;
}

function renderArt(name: string): string {
  if (name === "") {
    return "";
  }

  return withoutBlankEdges(
    figlet.textSync(name, {
      font: "Linguaholic Rounded",
      horizontalLayout: "full",
    }),
  );
}

function paint(text: string, painter: { multiline(value: string): string }): string {
  if (text === "") {
    return "";
  }

  return painter.multiline(text);
}

export function paintBrandBanner(name: string, options?: BrandBannerOptions): string {
  const tagline = options?.tagline ?? "";
  const art = options?.mode === "plain" ? "" : renderArt(name);
  const useArt = art !== "" && terminalFits(art);
  const paintedHeading = paint(useArt ? art : name, brandGradient);
  const paintedTagline = paint(tagline, taglineGradient);

  if (paintedHeading === "") {
    return paintedTagline;
  }

  if (paintedTagline === "") {
    return paintedHeading;
  }

  if (useArt) {
    return `${paintedHeading}\n${paintedTagline}`;
  }

  return `${paintedHeading} ${paintedTagline}`;
}
