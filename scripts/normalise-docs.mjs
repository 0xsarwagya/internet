import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

const DOC_FILE = /\.mdx?$/;
const EXTERNAL_LINK = /^(?:[a-z]+:|#|\/\/)/i;
const TERMINAL_SUFFIX = /\s*\[Terminal\]$/;
const MAX_DESCRIPTION_LENGTH = 160;

const markdownReader = unified().use(remarkParse).use(remarkFrontmatter).use(remarkGfm);
const mdxReader = unified().use(remarkParse).use(remarkFrontmatter).use(remarkGfm).use(remarkMdx);
const mdxWriter = unified()
  .use(remarkFrontmatter)
  .use(remarkGfm)
  .use(remarkMdx)
  .use(remarkStringify, { bullet: "-", emphasis: "_", rule: "-" });

const withoutExtension = (file) => file.replace(DOC_FILE, "");

export function listDocFiles(directory, below = "") {
  return readdirSync(path.join(directory, below))
    .flatMap((entry) => {
      const file = path.join(below, entry);
      if (statSync(path.join(directory, file)).isDirectory()) return listDocFiles(directory, file);
      return DOC_FILE.test(entry) ? [file] : [];
    })
    .sort();
}

function textOf(node) {
  return node.value ?? (node.children ?? []).map(textOf).join("");
}

function shorten(text) {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= MAX_DESCRIPTION_LENGTH) return line;
  const [firstSentence] = line.split(/(?<=\.)\s/);
  if (firstSentence.length <= MAX_DESCRIPTION_LENGTH) return firstSentence;
  return `${line.slice(0, MAX_DESCRIPTION_LENGTH - 1).replace(/\s+\S*$/, "")}…`;
}

function visit(node, change) {
  change(node);
  for (const child of node.children ?? []) visit(child, change);
}

function trimTerminalSuffix(node) {
  const lastText = node.type === "heading" ? node.children.at(-1) : undefined;
  if (lastText?.type === "text") lastText.value = lastText.value.replace(TERMINAL_SUFFIX, "");
}

/** Finds where a repository-relative link lives: a page of these docs, or a file on GitHub. */
function resolveLink(href, { file, pages, docsPath, repository }) {
  if (EXTERNAL_LINK.test(href)) return href;
  const [target, hash = ""] = href.split(/(?=#)/);
  if (target.startsWith("/") || target.startsWith("./assets/")) return href;
  const resolved = path.normalize(path.join(path.dirname(file), target));
  if (pages.has(withoutExtension(resolved))) {
    const page = withoutExtension(resolved).replace(/(?:^|\/)index$/, "");
    return `/docs${page && `/${page}`}${hash}`;
  }
  const repositoryPath = path.normalize(path.join(docsPath, resolved));
  return `${repository}/blob/HEAD/${repositoryPath}${hash}`;
}

/** HTML does not survive as MDX, so a page may only hide comments in it. */
function withoutComments(node, file) {
  if (!node.children) return node;
  const children = node.children.filter((child) => {
    if (child.type !== "html") return true;
    if (/^(?:<!--(?:(?!-->)[\s\S])*-->\s*)+$/.test(child.value.trim())) return false;
    throw new Error(`${file} contains HTML, which these docs cannot show: ${child.value}`);
  });
  return { ...node, children: children.map((child) => withoutComments(child, file)) };
}

/** Throws when a page would not build. */
export function assertMdx(source) {
  mdxReader.parse(source);
}

function readTree(source, file) {
  const reader = file.endsWith(".mdx") ? mdxReader : markdownReader;
  const tree = withoutComments(reader.parse(source), file);
  tree.children = tree.children.filter(({ type }) => type !== "yaml");
  return tree;
}

/** Rewrites one page into the shape every project shares: MDX with a title, a summary and its source. */
export function normaliseDoc(directory, file, context) {
  const source = readFileSync(path.join(directory, file), "utf8");
  const { data } = matter(source);
  const tree = readTree(source, file);
  const heading = tree.children.find(({ type, depth }) => type === "heading" && depth === 1);
  const opening = tree.children.find(({ type }) => type === "paragraph");

  tree.children = tree.children.filter((node) => node !== heading);
  visit(tree, (node) => {
    if (node.type === "link" || node.type === "definition") {
      node.url = resolveLink(node.url, { ...context, file });
    }
    trimTerminalSuffix(node);
  });

  const title = data.title ?? (heading && textOf(heading));
  if (!title) throw new Error(`${file} has neither a title nor a first heading`);
  const frontmatter = {
    title,
    description: data.description ?? shorten(opening ? textOf(opening) : ""),
    ...(data.order === undefined ? {} : { order: data.order }),
    source: context.isWrittenHere ? undefined : path.join(context.docsPath, file),
  };
  if (!frontmatter.source) delete frontmatter.source;
  return matter.stringify(`\n${mdxWriter.stringify(tree)}`, frontmatter);
}
