import type { MDXComponents } from "mdx/types";

import { projectMdxComponents } from "@/components/mdx/registry";
import { CodeBlock } from "@/components/mdx/code-block";
import { SiteLink } from "@/components/ui/site-link";

const COMPONENTS: MDXComponents = {
  ...projectMdxComponents,
  pre: CodeBlock,
  a: ({ href = "", ...anchorProps }) => <SiteLink href={href} {...anchorProps} />,
};

export function useMDXComponents(): MDXComponents {
  return COMPONENTS;
}
