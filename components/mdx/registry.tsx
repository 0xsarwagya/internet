import type { MDXComponents } from "mdx/types";

import { Graph3D } from "../graph3d/graph3d";
import { Callout } from "./callout";
import { CompatibilityMatrix } from "./compatibility-matrix";
import { Install } from "./install";
import { ProjectHero } from "./project-hero";
import { ProjectLinks } from "./project-links";

/** The vocabulary project repositories write their documentation in (mdxVersion 1). */
export const projectMdxComponents: MDXComponents = {
  Callout,
  CompatibilityMatrix,
  Graph3D,
  Install,
  ProjectHero,
  ProjectLinks,
};
