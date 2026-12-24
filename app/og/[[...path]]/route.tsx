import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { findDocument } from "@/lib/documents";

const SIZE = { width: 1200, height: 630 };
const LONG_TITLE_LENGTH = 48;

type Context = { params: Promise<{ path?: string[] }> };

function Card({ title }: { title: string }) {
  const fontSize = title.length > LONG_TITLE_LENGTH ? 72 : 104;
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0a0a0a",
        color: "#ffffff",
        fontFamily: "General Sans",
      }}
    >
      <div style={{ fontSize: 32 }}>sarwagya.wtf</div>
      <div style={{ fontSize, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{title}</div>
    </div>
  );
}

export async function GET(_request: Request, { params }: Context) {
  const { path: segments = [] } = await params;
  const document = findDocument(`/${segments.join("/")}`);
  if (!document) return new Response("Not found", { status: 404 });

  const generalSans = await readFile(
    path.join(process.cwd(), "assets", "fonts", "general-sans-500.ttf"),
  );
  const title = segments.length === 0 ? "An independent corner of the internet." : document.title;
  return new ImageResponse(<Card title={title} />, {
    ...SIZE,
    fonts: [{ name: "General Sans", data: generalSans, weight: 500 }],
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
  });
}
