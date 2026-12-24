import createMDX from "@next/mdx";
import { wgslTurbopackRule } from "@vgpu/wgsl/next";
import path from "node:path";

import { legacyRedirects } from "./lib/legacy.mjs";

const fromRoot = (relativePath) => path.join(import.meta.dirname, relativePath);

/** @type {import("next").NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx"],
  outputFileTracingRoot: import.meta.dirname,
  outputFileTracingIncludes: { "/**": ["./content/**/*", "./assets/fonts/*.ttf"] },
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.wgsl": wgslTurbopackRule({ minify: true }) },
  },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  redirects: async () => legacyRedirects(),
  headers: async () => [
    {
      source: "/((?!_next/|api/|og(?:/|$)|oss-assets/|photography/).*)",
      headers: [{ key: "Vary", value: "Accept" }],
    },
  ],
  rewrites: async () => [{ source: "/:path*.md", destination: "/api/markdown/:path*" }],
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [["remark-frontmatter"], ["remark-gfm"], [fromRoot("lib/remark-site.mjs")]],
    rehypePlugins: [
      [
        "rehype-pretty-code",
        {
          theme: { light: "min-light", dark: "min-dark" },
          defaultColor: false,
          keepBackground: false,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
