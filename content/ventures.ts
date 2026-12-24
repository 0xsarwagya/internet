/** What the author founded or co-founded, beside the projects in content/projects. */
export const VENTURES = [
  {
    slug: "fyrmira",
    title: "Fyrmira",
    kind: "Startup",
    tagline: "Starter kit for Bluetooth products. Sold out in a month.",
    url: "https://www.fyrmira.dev",
  },
  {
    slug: "vestcodes",
    title: "Vestcodes",
    kind: "Startup",
    tagline: "Healthcare software and AI studio for India.",
    url: "https://www.vestcodes.com",
  },
  {
    slug: "esportzvio",
    title: "Esportzvio",
    kind: "Startup, sold",
    tagline: "The gaming company I started in 2021.",
    url: "https://github.com/Esportzvio",
  },
  {
    slug: "blerivo",
    title: "Blerivo",
    kind: "Open source",
    tagline: "One open layer for the watches India wears.",
    url: "https://blerivo.xyz",
  },
] as const;

/** Startups, side hustles and open source on one shelf, mixed on purpose. */
export const SHELF_ORDER: readonly string[] = [
  "fyrmira",
  "ghost",
  "vestcodes",
  "niche",
  "ontoly",
  "esportzvio",
  "render-my-email",
  "handoff",
  "nonlinear",
  "blerivo",
  "clinical-receipt",
  "local",
  "agnostic-web-ble",
  "same-state",
  "fyrmira-schema",
  "durable-local",
  "maifar-storage",
];
