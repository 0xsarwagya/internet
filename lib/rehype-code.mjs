import { createCssVariablesTheme, createHighlighter } from "shiki";

const LANGUAGES = [
  "bash", "c", "cmake", "dart", "diff", "go", "html", "javascript", "json", "jsx", "kotlin",
  "python", "rust", "shellscript", "sql", "swift", "toml", "tsx", "typescript", "yaml",
];
const PLAIN_LANGUAGE = "text";
const TITLE_META = /title="([^"]+)"/;

const theme = createCssVariablesTheme({ name: "ink", variablePrefix: "--code-", fontStyle: false });
let highlighterPromise;

const getHighlighter = () => (highlighterPromise ??= createHighlighter({ themes: [theme], langs: LANGUAGES }));

const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join("");

function languageOf(code) {
  const classNames = code.properties?.className ?? [];
  return classNames.find((name) => name.startsWith("language-"))?.slice("language-".length) ?? PLAIN_LANGUAGE;
}

function findCodeBlocks(node) {
  const isBlock = node.tagName === "pre" && node.children[0]?.tagName === "code";
  return isBlock ? [node] : (node.children ?? []).flatMap(findCodeBlocks);
}

function highlight(highlighter, block) {
  const [code] = block.children;
  const language = languageOf(code);
  const isKnown = highlighter.getLoadedLanguages().includes(language);
  const highlighted = highlighter.codeToHast(textOf(code).replace(/\n$/, ""), {
    lang: isKnown ? language : PLAIN_LANGUAGE,
    theme: "ink",
  });
  block.children = highlighted.children[0].children;
  block.properties = { "data-language": language, "data-title": TITLE_META.exec(code.data?.meta ?? "")?.[1] };
}

/** Colours code at build time, in the greys that app/styles/tech.css names. */
export default function rehypeCode() {
  return async (tree) => {
    const highlighter = await getHighlighter();
    for (const block of findCodeBlocks(tree)) highlight(highlighter, block);
  };
}
