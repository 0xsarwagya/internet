#!/usr/bin/env node
/** Syncs every project in oss/sources.json from the main branch of its public repository. */
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const SOURCES = JSON.parse(readFileSync("oss/sources.json", "utf8"));
const checkoutRoot = mkdtempSync(path.join(tmpdir(), "oss-sync-"));

async function syncProject({ slug, repository }) {
  const checkout = path.join(checkoutRoot, slug);
  await run("git", ["clone", "--quiet", "--depth", "1", `https://github.com/${repository}.git`, checkout]);
  const siteFolder = path.join("oss", slug);
  const siteOption = existsSync(siteFolder) ? ["--site", siteFolder] : [];
  const { stdout } = await run("node", ["scripts/oss-sync.mjs", checkout, "--repo", repository, ...siteOption]);
  return stdout;
}

const results = await Promise.allSettled(SOURCES.map(syncProject));
rmSync(checkoutRoot, { recursive: true, force: true });

results.forEach(({ status, value, reason }, index) => {
  console.log(status === "fulfilled" ? value : `${SOURCES[index].slug} failed\n${reason.stderr || reason.message}`);
});
if (results.some(({ status }) => status === "rejected")) process.exitCode = 1;
