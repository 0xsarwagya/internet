import path from "node:path";

import {
  optionalDate,
  optionalText,
  optionalTextList,
  readContentFiles,
  requireDate,
  requireOneOf,
  requireText,
  type ContentFile,
} from "./frontmatter";

export const NOTE_CATEGORIES = {
  philosophy: "Philosophy",
  engineering: "Engineering",
  tech: "Tech",
  security: "Security",
  myth: "Myth",
  books: "Books",
} as const;

export type NoteCategory = keyof typeof NOTE_CATEGORIES;

export type ArticleKind = "essay" | "take" | "note";

export type Article = {
  kind: ArticleKind;
  slug: string;
  path: string;
  title: string;
  summary: string;
  date: string;
  updated?: string;
  topics: string[];
  readingMinutes: number;
  body: string;
};

export type Note = Article & {
  category: NoteCategory;
  /** The year folder the file is kept in. */
  folder: string;
};

const WORDS_PER_MINUTE = 220;
const MAX_EXCERPT_LENGTH = 160;

function excerptOf(markdown: string): string {
  const paragraph = markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("#"));
  const plain = (paragraph ?? "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= MAX_EXCERPT_LENGTH) return plain;
  return `${plain.slice(0, MAX_EXCERPT_LENGTH - 3).replace(/\s+\S*$/, "")}…`;
}

function toArticle(file: ContentFile, kind: ArticleKind): Article {
  const wordCount = file.body.split(/\s+/).filter(Boolean).length;
  return {
    kind,
    slug: file.slug,
    path: kind === "note" ? `/margins/${file.slug}` : `/writing/${file.slug}`,
    title: requireText(file, "title"),
    summary: optionalText(file, "summary") ?? excerptOf(file.body),
    date: requireDate(file, "date"),
    updated: optionalDate(file, "updated"),
    topics: optionalTextList(file, "topics"),
    readingMinutes: Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE)),
    body: file.body,
  };
}

function toNote(file: ContentFile): Note {
  const categories = Object.keys(NOTE_CATEGORIES) as NoteCategory[];
  return {
    ...toArticle(file, "note"),
    folder: path.basename(path.dirname(file.filepath)),
    category: requireOneOf(file, "category", categories),
  };
}

const byNewest = (left: Article, right: Article) => right.date.localeCompare(left.date);

let cachedWriting: Article[] | null = null;
let cachedNotes: Note[] | null = null;

/** Essays and takes, newest first. */
export function getWriting(): Article[] {
  cachedWriting ??= [
    ...readContentFiles("content/essays").map((file) => toArticle(file, "essay")),
    ...readContentFiles("content/takes").map((file) => toArticle(file, "take")),
  ].sort(byNewest);
  return cachedWriting;
}

export function getNotes(): Note[] {
  cachedNotes ??= readContentFiles("content/margins").map(toNote).sort(byNewest);
  return cachedNotes;
}
