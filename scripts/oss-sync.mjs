#!/usr/bin/env node
/**
 * Synchronize a project repository's public content into the OSS snapshot
 * directory. Used locally for authoring and by each project's publish
 * workflow in CI.
 *
 * Usage:
 *   node scripts/oss-sync.mjs <path-to-project-repo>
 *     [--repo owner/name] [--commit sha] [--out content/workshop] [--site folder]
 *
 * --site names the folder with manifest.json and landing.mdx, for a repository that has none.
 * Pages in its docs folder are added to the repository's own.
 *
 * The script validates before it copies, and only ever touches the snapshot
 * directory belonging to the project's own slug.
 */

import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";

import { assertMdx, listDocFiles, normaliseDoc } from "./normalise-docs.mjs";

const SUPPORTED_SCHEMA = 1;
const SUPPORTED_MDX = 1;
const DEFAULT_OUT = "content/workshop";
const RETIRED_OUT = "apps/oss/content/projects";
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** The semantic MDX vocabulary implemented in components/mdx (mdxVersion 1). */
const SEMANTIC_VOCABULARY = new Set([
  "ProjectHero",
  "DemoVideo",
  "Install",
  "Callout",
  "CompatibilityMatrix",
  "RuntimeMap",
  "ProjectLinks",
  "Steps",
  "Tabs",
  "Graph3D",
]);
/** Vocabulary names that are allowed but not yet implemented by the renderer. */
const IMPLEMENTED_VOCABULARY = new Set([
  "ProjectHero",
  "Install",
  "Callout",
  "CompatibilityMatrix",
  "ProjectLinks",
  "Graph3D",
]);

function fail(message) {
  console.error(`\noss-sync failed:\n\n${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { out: DEFAULT_OUT };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--repo") args.repo = argv[++i];
    else if (arg === "--commit") args.commit = argv[++i];
    else if (arg === "--out") args.out = argv[++i];
    else if (arg === "--site") args.site = argv[++i];
    else positional.push(arg);
  }
  if (positional.length !== 1) {
    fail("Expected exactly one argument: the path to the project repository.");
  }
  if (path.resolve(args.out).endsWith(RETIRED_OUT)) {
    fail(`${RETIRED_OUT} is gone. Publish to ${DEFAULT_OUT} instead.`);
  }
  args.projectPath = path.resolve(positional[0]);
  return args;
}

function frontmatterOf(source) {
  const match = /^---\n([\s\S]*?)\n---/.exec(source);
  return match ? match[1] : null;
}

function validateMdx(filePath, { requireTitle }) {
  const source = readFileSync(filePath, "utf8");
  const frontmatter = frontmatterOf(source);
  if (requireTitle && (!frontmatter || !/^title:/m.test(frontmatter))) {
    fail(`Missing frontmatter "title" in ${filePath}`);
  }
  // Custom (capitalized) JSX components must be part of the vocabulary.
  const body = frontmatter ? source.slice(source.indexOf("---", 3) + 3) : source;
  const withoutCode = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  for (const match of withoutCode.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) {
    const name = match[1];
    if (!SEMANTIC_VOCABULARY.has(name)) {
      fail(
        `Unknown semantic MDX component:\n\n  <${name} />\n\nFile:\n  ${filePath}\n\nSupported mdxVersion: ${SUPPORTED_MDX}\nSupported components: ${[...SEMANTIC_VOCABULARY].join(", ")}`,
      );
    }
    if (!IMPLEMENTED_VOCABULARY.has(name)) {
      fail(
        `Semantic component <${name} /> is in the vocabulary but not yet implemented by the renderer.\n\nFile:\n  ${filePath}\n\nImplement it in components/mdx before publishing content that uses it.`,
      );
    }
  }
  try {
    assertMdx(source);
  } catch (error) {
    fail(`${filePath} is not valid MDX: ${error.message}`);
  }
}

/** Stable digest of every snapshot file except .provenance.json. */
function snapshotDigest(dir) {
  const hash = createHash("sha256");
  const walk = (current) => {
    for (const entry of readdirSync(current).sort()) {
      const full = path.join(current, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else if (path.relative(dir, full) !== ".provenance.json") {
        hash.update(path.relative(dir, full));
        hash.update("\0");
        hash.update(readFileSync(full));
        hash.update("\0");
      }
    }
  };
  walk(dir);
  return hash.digest("hex");
}

/** Every page of a project by its file name, the repository's own first and then those written here. */
function collectDocs({ manifest, projectPath, sitePath }) {
  const folders = [
    manifest.docs && { directory: path.join(projectPath, manifest.docs), docsPath: manifest.docs },
    sitePath && { directory: path.join(sitePath, "docs"), isWrittenHere: true, docsPath: "docs" },
  ].filter((folder) => folder && existsSync(folder.directory));
  const hiddenPages = new Set(manifest.hiddenDocs ?? []);
  const listed = folders.map((folder) => ({
    folder,
    files: listDocFiles(folder.directory).filter((file) => !hiddenPages.has(file.replace(/\.mdx?$/, ""))),
  }));
  const pages = new Set(listed.flatMap(({ files }) => files.map((file) => file.replace(/\.mdx?$/, ""))));
  const { repository } = manifest;
  return new Map(
    listed.flatMap(({ folder, files }) =>
      files.map((file) => [
        file.replace(/\.mdx?$/, ".mdx"),
        normaliseDoc(folder.directory, file, { ...folder, pages, repository }),
      ]),
    ),
  );
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const { projectPath } = args;

  const sitePath = args.site ? path.resolve(args.site) : null;
  const manifestPath = path.join(sitePath ?? path.join(projectPath, "site"), "manifest.json");
  if (!existsSync(manifestPath)) {
    fail(`Missing manifest: ${manifestPath}`);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (manifest.schemaVersion !== SUPPORTED_SCHEMA) {
    fail(`Unsupported manifest schemaVersion: ${manifest.schemaVersion}`);
  }
  if (manifest.mdxVersion !== SUPPORTED_MDX) {
    fail(`Unsupported mdxVersion: ${manifest.mdxVersion}`);
  }
  for (const field of ["slug", "name", "description", "status", ...(sitePath ? [] : ["landing", "docs"])]) {
    if (typeof manifest[field] !== "string" || manifest[field].length === 0) {
      fail(`Manifest field "${field}" is required.`);
    }
  }
  if (!SLUG_PATTERN.test(manifest.slug)) {
    fail(`Manifest slug "${manifest.slug}" must match ${SLUG_PATTERN}.`);
  }

  const landingPath = sitePath ? path.join(sitePath, "landing.mdx") : path.join(projectPath, manifest.landing);
  const assetsPath = manifest.assets ? path.join(projectPath, manifest.assets) : null;
  const demoPath = manifest.demo ? path.join(projectPath, manifest.demo) : null;
  if (!existsSync(landingPath)) fail(`Declared landing path does not exist: ${landingPath}`);
  if (assetsPath && !existsSync(assetsPath)) fail(`Declared assets path does not exist: ${assetsPath}`);
  if (demoPath && !existsSync(path.join(demoPath, "index.tsx"))) {
    fail(`Declared demo is missing its entry point: ${path.join(demoPath, "index.tsx")}`);
  }

  // Validate MDX + collect referenced assets.
  const referencedAssets = new Set();
  const collect = (file, requireTitle) => {
    const source = readFileSync(file, "utf8");
    validateMdx(file, { requireTitle });
    for (const match of source.matchAll(/["(](\.\/assets\/[^")\s]+)[")]/g)) {
      referencedAssets.add(match[1].replace(/^\.\/assets\//, ""));
    }
  };
  collect(landingPath, true);
  const docs = collectDocs({ manifest, projectPath, sitePath });
  if (!docs.has("index.mdx")) fail(`Documentation must include an index entrance: ${manifest.slug}`);

  // Build it aside, so a page that fails leaves the published snapshot alone.
  const stagingDir = mkdtempSync(path.join(tmpdir(), "oss-snapshot-"));
  process.on("exit", () => rmSync(stagingDir, { recursive: true, force: true }));

  const outRoot = path.resolve(args.out);
  const snapshotDir = path.join(outRoot, manifest.slug);
  const previousDigest = existsSync(snapshotDir) ? snapshotDigest(snapshotDir) : null;
  let previousProvenance = null;
  try {
    previousProvenance = JSON.parse(
      readFileSync(path.join(snapshotDir, ".provenance.json"), "utf8"),
    );
  } catch {
    previousProvenance = null;
  }
  writeFileSync(
    path.join(stagingDir, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  cpSync(landingPath, path.join(stagingDir, "landing.mdx"));
  for (const [file, contents] of docs) {
    const target = path.join(stagingDir, "docs", file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
    collect(target, true);
  }
  for (const asset of referencedAssets) {
    if (!assetsPath || !existsSync(path.join(assetsPath, asset))) {
      fail(`Referenced asset does not exist: ./assets/${asset}`);
    }
  }
  if (assetsPath) cpSync(assetsPath, path.join(stagingDir, "assets"), { recursive: true });
  if (demoPath) cpSync(demoPath, path.join(stagingDir, "demo"), { recursive: true });

  rmSync(snapshotDir, { recursive: true, force: true });
  cpSync(stagingDir, snapshotDir, { recursive: true });

  let sourceCommit = args.commit;
  if (!sourceCommit) {
    try {
      sourceCommit = execSync("git rev-parse HEAD", { cwd: projectPath }).toString().trim();
    } catch {
      sourceCommit = "unknown";
    }
  }
  const packageJsonPath = path.join(projectPath, "package.json");
  const version =
    manifest.version ??
    (existsSync(packageJsonPath) ? JSON.parse(readFileSync(packageJsonPath, "utf8")).version : undefined);

  const provenance = {
    sourceRepository: args.repo ?? "local",
    sourceCommit,
    ...(version ? { version } : {}),
    publishedAt: new Date().toISOString(),
    manifestSchemaVersion: manifest.schemaVersion,
  };
  // A re-sync that changes nothing keeps its original timestamp, so the
  // publish workflow's "no content changes" guard actually fires instead
  // of opening timestamp-only PRs.
  const unchanged =
    previousDigest !== null &&
    previousProvenance !== null &&
    snapshotDigest(snapshotDir) === previousDigest &&
    previousProvenance.sourceRepository === provenance.sourceRepository &&
    previousProvenance.sourceCommit === provenance.sourceCommit &&
    previousProvenance.version === provenance.version &&
    previousProvenance.manifestSchemaVersion === provenance.manifestSchemaVersion;
  if (unchanged) {
    provenance.publishedAt = previousProvenance.publishedAt;
  }

  writeFileSync(
    path.join(snapshotDir, ".provenance.json"),
    JSON.stringify(provenance, null, 2) + "\n",
  );

  console.log(`Synchronized ${manifest.slug} → ${snapshotDir}`);
  console.log(`  source: ${args.repo ?? "local"}@${sourceCommit.slice(0, 7)}`);
  console.log(`  docs:   ${docs.size} pages`);
  console.log(`  assets: ${referencedAssets.size} referenced, all present`);
}

main();
