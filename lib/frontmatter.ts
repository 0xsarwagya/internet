import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import matter from "gray-matter";

type Fields = Record<string, unknown>;

export type ContentFile = {
  slug: string;
  filepath: string;
  fields: Fields;
  /** The frontmatter as written, before YAML turns dates into Date objects. */
  rawFields: string;
  body: string;
};

/** Read every .mdx file under a content directory. */
export function readContentFiles(relativeDirectory: string): ContentFile[] {
  const directory = path.join(process.cwd(), relativeDirectory);
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((filename) => filename.endsWith(".mdx"))
    .map((filename) => {
      const filepath = path.join(directory, filename);
      const { data, content, matter: rawFields } = matter(readFileSync(filepath, "utf8"), {});
      return {
        slug: path.basename(filename, ".mdx"),
        filepath,
        fields: data,
        rawFields,
        body: content.trim(),
      };
    });
}

export function optionalText(file: ContentFile, field: string): string | undefined {
  const text = file.fields[field];
  if (text === undefined) return undefined;
  if (typeof text === "string" && text.trim()) return text.trim();
  throw invalidField(file, field, "non-empty text");
}

export function requireText(file: ContentFile, field: string): string {
  const text = optionalText(file, field);
  if (text === undefined) throw invalidField(file, field, "non-empty text");
  return text;
}

export function requireDate(file: ContentFile, field: string): string {
  const raw = file.fields[field];
  const text = raw instanceof Date ? raw.toISOString().slice(0, 10) : raw;
  if (typeof text !== "string" || !isCalendarDate(text) || !file.rawFields.includes(text)) {
    throw invalidField(file, field, "a real YYYY-MM-DD date");
  }
  return text;
}

export function optionalDate(file: ContentFile, field: string): string | undefined {
  return file.fields[field] === undefined ? undefined : requireDate(file, field);
}

export function optionalTextList(file: ContentFile, field: string): string[] {
  const list = file.fields[field] ?? [];
  if (Array.isArray(list) && list.every((text) => typeof text === "string")) return list;
  throw invalidField(file, field, "a list of text");
}

export function requireUrl(file: ContentFile, field: string): string {
  const text = requireText(file, field);
  const isSitePath = /^\/(?!\/)/.test(text);
  const isWebAddress = /^https?:$/.test(URL.parse(text)?.protocol ?? "");
  if (!isSitePath && !isWebAddress) {
    throw invalidField(file, field, "a site path or an absolute URL");
  }
  return text;
}

export function requireOneOf<Option extends string>(
  file: ContentFile,
  field: string,
  options: readonly Option[],
): Option {
  const text = requireText(file, field);
  const match = options.find((option) => option === text);
  if (!match) throw invalidField(file, field, `one of ${options.join(", ")}`);
  return match;
}

function isCalendarDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const parsed = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(text);
}

function invalidField(file: ContentFile, field: string, expected: string): Error {
  return new Error(
    `Invalid "${field}" in ${file.filepath}: expected ${expected}, got ${JSON.stringify(file.fields[field])}`,
  );
}
