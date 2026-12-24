import type { Root, RootContent } from "mdast";
import type { Graph3DProps } from "@/components/graph3d/types";
import type { MdxJsxAttribute, MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { VFile } from "vfile";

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

/** What each documentation component says once it is plain Markdown. */
function plainNodesOf(element: MdxJsxFlowElement): FlowNode[] {
  const attributes = attributesOf(element);
  switch (element.name) {
    case "Callout":
      return [{ type: "blockquote", children: element.children }];
    case "Install":
      return [{ type: "code", lang: "sh", value: `pnpm add ${attributes.package}` }];
    case "ProjectLinks":
      return [linkList(attributes)];
    case "CompatibilityMatrix":
      return [{ type: "code", lang: "js", value: attributes.rows ?? "" }];
    case "Graph3D":
      return [graphList(element)];
    default:
      return element.children;
  }
}

function withoutComponents(nodes: readonly FlowNode[]): FlowNode[] {
  return nodes.flatMap((node) => {
    if (node.type === "mdxJsxFlowElement") return withoutComponents(plainNodesOf(node));
    if (node.type === "mdxFlowExpression" || node.type === "mdxjsEsm") return [];
    return [node];
  });
}

function makeLinksAbsolute(node: Root | FlowNode | { url?: string; children?: unknown[] }) {
  if ("url" in node && typeof node.url === "string" && /^[/#]/.test(node.url)) {
    if (node.url.startsWith("/")) node.url = new URL(node.url, SITE.url).toString();
  }
  if (!("children" in node)) return;
  for (const child of node.children ?? []) makeLinksAbsolute(child as FlowNode);
}

/** Turns an MDX body into Markdown that reads correctly away from this site. */
export function toPlainMarkdown(mdx: string, filepath: string): string {
  const file = new VFile({ value: mdx, path: filepath });
  const tree = parser.runSync(parser.parse(file), file) as Root;
  tree.children = withoutComponents(tree.children) as Root["children"];
  makeLinksAbsolute(tree);
  return writer.stringify(tree).trim();
}
