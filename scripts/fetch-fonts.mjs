import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

// General Sans may be served by a site but not redistributed in a public repository.
const FONT_DIRECTORY = path.join(process.cwd(), "assets", "fonts");
const FETCH_TIMEOUT_MS = 20_000;

const FONTS = [
  {
    filename: "general-sans-variable.woff2",
    url: "https://cdn.fontshare.com/wf/LHQJ5KSAL7VGAEIDSTEXCCOIUKFLT2I6/GW57XUEG4ZBVMLZZTQZTGYPROITRRQ5W/JA3IZUEMJ2J6WWT2OQVJOAWDXO3YL4YG.woff2",
    sha256: "49d3fbd2f1bcc9850d8d939cabf107d6ade508ce08419fca466b06879e4a0a8e",
  },
  {
    filename: "general-sans-500.ttf",
    url: "https://cdn.fontshare.com/wf/3RZHWSNONLLWJK3RLPEKUZOMM56GO4LJ/BPDRY7AHVI3MCDXXVXTQQ76H3UXA63S3/SB2OEB6IKZPRR6JT4GFJ2TFT6HBB6AZN.ttf",
    sha256: "e85572fe6aeb18a198f3de24971285ebb54022fcc12dc816104ee746fbf77cf4",
  },
];

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function ensureFont({ filename, url, sha256 }) {
  const filepath = path.join(FONT_DIRECTORY, filename);
  if (existsSync(filepath) && digest(readFileSync(filepath)) === sha256) return;

  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${filename}: ${url} answered ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (digest(bytes) !== sha256) throw new Error(`${filename}: checksum does not match`);
  writeFileSync(filepath, bytes);
}

mkdirSync(FONT_DIRECTORY, { recursive: true });
await Promise.all(FONTS.map(ensureFont));
