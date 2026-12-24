import type { PhrasingContent, Root, RootContent, TableRow } from "mdast";
import type { Graph3DProps } from "@/components/graph3d/types";
import type { MdxJsxAttribute, MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { VFile } from "vfile";

import { DEFAULT_COLUMNS, type CompatibilityColumn, type CompatibilityRow } from "./compatibility";
import { describeGraph } from "./graph-in-words";
import { readLiteral } from "./literal";
import remarkSite from "./remark-site.mjs";
import { SITE } from "./site";

type FlowNode = RootContent;

const LINK_LABELS = { docs: "Documentation", demo: "Demo", repository: "Source", npm: "npm" };

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkSite);
const writer = unified()
  .use(remarkGfm)
  .use(remarkStringify, { bullet: "-", emphasis: "_", rule: "-" });

function attributesOf(element: MdxJsxFlowElement): Record<string, string> {
  return Object.fromEntries(
    element.attributes
      .filter((attribute): attribute is MdxJsxAttribute => attribute.type === "mdxJsxAttribute")
      .map(({ name, value }) => [name, typeof value === "string" ? value : (value?.value ?? "")]),
  );
}

function linkList(links: Record<string, string>): FlowNode {
  const labelled = Object.entries(LINK_LABELS).filter(([name]) => links[name]);
  return {
    type: "list",
    spread: false,
    children: labelled.map(([name, label]) => ({
      type: "listItem",
      children: [
        {
          type: "paragraph",
          children: [
            { type: "link", url: links[name] ?? "", children: [{ type: "text", value: label }] },
          ],
        },
      ],
    })),
  };
}

function dataAttribute(element: MdxJsxFlowElement, name: string): unknown {
  const attribute = element.attributes.find(
    (candidate) => candidate.type === "mdxJsxAttribute" && candidate.name === name,
  );
  if (!attribute?.value || typeof attribute.value === "string") return undefined;
  const statement = attribute.value.data?.estree?.body[0];
  if (statement?.type !== "ExpressionStatement") throw new Error(`Cannot read ${name}`);
  return readLiteral(statement.expression);
}

function graphList(element: MdxJsxFlowElement): FlowNode {
  const nodes = dataAttribute(element, "nodes") as Graph3DProps["nodes"];
  const edges = dataAttribute(element, "edges") as Graph3DProps["edges"];
  return {
    type: "list",
    spread: false,
    children: describeGraph({ nodes, edges }).map(({ label, text }) => ({
      type: "listItem",
      children: [
        {
          type: "paragraph",
          children: [
            { type: "strong", children: [{ type: "text", value: label }] },
            { type: "text", value: text && `: ${text}` },
          ],
        },
      ],
    })),
  };
}

const tableRow = (cells: readonly string[]): TableRow => ({
  type: "tableRow",
  children: cells.map((value) => ({ type: "tableCell", children: [{ type: "text", value }] })),
});

function matrixTable(element: MdxJsxFlowElement): FlowNode {
  const rows = dataAttribute(element, "rows") as CompatibilityRow[];
  const columns = (dataAttribute(element, "columns") as CompatibilityColumn[] | undefined) ?? DEFAULT_COLUMNS;
  const shownColumns = rows.some(({ note }) => note) ? [...columns, { key: "note", label: "Note" }] : columns;
  return {
    type: "table",
    children: [
      tableRow(shownColumns.map(({ label }) => label)),
      ...rows.map((row) => tableRow(shownColumns.map(({ key }) => row[key] ?? ""))),
    ],
  };
}

/** What each documentation component says once it is plain Markdown. */
function plainNodesOf(element: MdxJsxFlowElement): FlowNode[] {
  const attributes = attributesOf(element);
  switch (element.name) {
    case "Callout": {
      const title: FlowNode[] = attributes.title
        ? [{ type: "paragraph", children: [{ type: "strong", children: [{ type: "text", value: attributes.title }] }] }]
        : [];
      return [{ type: "blockquote", children: [...title, ...element.children] as typeof element.children }];
    }
    case "Install":
      return [{ type: "code", lang: "sh", value: `pnpm add ${attributes.package}` }];
    case "ProjectLinks":
      return [linkList(attributes)];
    case "CompatibilityMatrix":
      return [matrixTable(element)];
    case "Graph3D":
      return [graphList(element)];
    default:
      return element.children;
  }
}

const isInlineElement = (node: unknown): node is MdxJsxTextElement =>
  (node as { type: string }).type === "mdxJsxTextElement";

const isBlank = (node: PhrasingContent) => node.type === "text" && !node.value.trim();

/** A component written on one line parses as a paragraph, although it renders as a block. */
function blockOnOneLine(node: FlowNode): MdxJsxFlowElement | undefined {
  if (node.type !== "paragraph") return undefined;
  const [element, ...others] = node.children.filter((child) => !isBlank(child));
  if (!isInlineElement(element) || others.length > 0 || !/^[A-Z]/.test(element.name ?? "")) return undefined;
  return {
    type: "mdxJsxFlowElement",
    name: element.name,
    attributes: element.attributes,
    children: [{ type: "paragraph", children: element.children }],
  };
}

function withoutInlineElements(nodes: readonly PhrasingContent[]): PhrasingContent[] {
  return nodes.flatMap((node) => {
    if (!("children" in node)) return [node];
    const children = withoutInlineElements(node.children as PhrasingContent[]);
    return isInlineElement(node) ? children : [{ ...node, children } as PhrasingContent];
  });
}

function withoutNestedComponents(node: FlowNode): FlowNode {
  if (!("children" in node)) return node;
  const isText = node.type === "paragraph" || node.type === "heading" || node.type === "tableCell";
  const children = isText
    ? withoutInlineElements(node.children)
    : withoutComponents(node.children as FlowNode[]);
  return { ...node, children } as FlowNode;
}

function withoutComponents(nodes: readonly FlowNode[]): FlowNode[] {
  return nodes.flatMap((node) => {
    const block = node.type === "mdxJsxFlowElement" ? node : blockOnOneLine(node);
    if (block) return withoutComponents(plainNodesOf(block));
    if (node.type === "mdxFlowExpression" || node.type === "mdxjsEsm") return [];
    return [withoutNestedComponents(node)];
  });
}

function makeLinksAbsolute(node: Root | FlowNode | { url?: string; children?: unknown[] }) {
  if ("url" in node && typeof node.url === "string" && /^[/#]/.test(node.url)) {
    if (node.url.startsWith("/")) node.url = new URL(node.url, SITE.url).toString();
  }
  if (!("children" in node)) return;
  for (const child of node.children ?? []) makeLinksAbsolute(child as FlowNode);
}

const textOf = (node: { value?: string; children?: unknown[] }): string =>
  node.value ?? (node.children ?? []).map((child) => textOf(child as typeof node)).join("");

export type PageHeading = { id: string; text: string; depth: number };

/** The headings a reader can jump to, with the ids the page gives them. */
export function getPageHeadings(mdx: string, filepath: string): PageHeading[] {
  const file = new VFile({ value: mdx, path: filepath });
  const tree = parser.runSync(parser.parse(file), file) as Root;
  return tree.children.flatMap((node) => {
    if (node.type !== "heading" || node.depth > 3) return [];
    const { id } = (node.data as { hProperties: { id: string } }).hProperties;
    return [{ id, text: textOf(node), depth: node.depth }];
  });
}

/** Turns an MDX body into Markdown that reads correctly away from this site. */
export function toPlainMarkdown(mdx: string, filepath: string): string {
  const file = new VFile({ value: mdx, path: filepath });
  const tree = parser.runSync(parser.parse(file), file) as Root;
  tree.children = withoutComponents(tree.children) as Root["children"];
  makeLinksAbsolute(tree);
  return writer.stringify(tree).trim();
}
