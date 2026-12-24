import type { MDXComponents } from "mdx/types";

import { projectMdxComponents } from "@/components/mdx/registry";
import { SiteLink } from "@/components/ui/site-link";

const COMPONENTS: MDXComponents = {
  ...projectMdxComponents,
  pre: (preProps) => <pre tabIndex={0} {...preProps} />,
  a: ({ href = "", ...anchorProps }) => <SiteLink href={href} {...anchorProps} />,
};

export function useMDXComponents(): MDXComponents {
  return COMPONENTS;
}
