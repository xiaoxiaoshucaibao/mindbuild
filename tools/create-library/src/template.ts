import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createTemplate } from "bingo";
import { z } from "zod";
import { libraryNameFromDirectory } from "./library-directory.ts";

const templateDirectory = join(import.meta.dirname, "../template");

type TemplateDirectory = { [name: string]: TemplateNode };
type TemplateNode = string | TemplateDirectory;

function readTemplate(directory: string): TemplateDirectory {
  const files: TemplateDirectory = {};
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    files[entry.name] = entry.isDirectory() ? readTemplate(path) : readFileSync(path, "utf8");
  }
  return files;
}

function toTitleCase(directoryName: string) {
  return directoryName
    .split(/[-_\s]+/)
    .filter((word) => word.length > 0)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(" ");
}

function fillText(content: string, name: string, description: string) {
  return content.replaceAll("{{description}}", description).replaceAll("{{name}}", name);
}

function fillPackageManifest(content: string, name: string, description: string) {
  const parsed: unknown = JSON.parse(content);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("template package.json must be an object");
  }
  if (
    !("name" in parsed) ||
    !("description" in parsed) ||
    typeof parsed.name !== "string" ||
    typeof parsed.description !== "string"
  ) {
    throw new Error("template package.json must include string name and description");
  }
  parsed.name = fillText(parsed.name, name, description);
  parsed.description = fillText(parsed.description, name, description);
  return `${JSON.stringify(parsed, null, 2)}\n`;
}

function fillDirectory(
  directory: TemplateDirectory,
  name: string,
  description: string,
): TemplateDirectory {
  const files: TemplateDirectory = {};
  for (const [fileName, node] of Object.entries(directory)) {
    if (typeof node === "string") {
      files[fileName] =
        fileName === "package.json"
          ? fillPackageManifest(node, name, description)
          : fillText(
              node,
              fileName.toLowerCase() === "readme.md" ? toTitleCase(name) : name,
              description,
            );
      continue;
    }
    files[fileName] = fillDirectory(node, name, description);
  }
  return files;
}

const templateFiles = readTemplate(templateDirectory);

function linkInstalledVitePlusCommand() {
  const script = fileURLToPath(
    new URL("./link-installed-vite-plus.ts", import.meta.url),
  ).replaceAll("\\", "/");
  return `node ${script}`;
}

const produceContextSchema = z.object({
  directory: z.string().min(1),
});

export default createTemplate({
  options: {
    description: z.string().min(1).describe("Package description"),
  },
  async produce(context) {
    const { directory } = produceContextSchema.parse(context);
    return {
      files: fillDirectory(
        templateFiles,
        libraryNameFromDirectory(directory),
        context.options.description,
      ),
      scripts: [
        {
          commands: [linkInstalledVitePlusCommand()],
          silent: true,
        },
      ],
    };
  },
});
