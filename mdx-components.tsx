import type { MDXComponents } from "mdx/types";

import { projectMdxComponents } from "@/components/mdx/registry";
import { SiteLink } from "@/components/ui/site-link";

const COMPONENTS: MDXComponents = {
  ...projectMdxComponents,
  a: ({ href = "", ...anchorProps }) => <SiteLink href={href} {...anchorProps} />,
};

export function useMDXComponents(): MDXComponents {
  return COMPONENTS;
}
