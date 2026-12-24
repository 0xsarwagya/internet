import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { findDocument } from "@/lib/documents";
import { getPage, HOME_SLUG } from "@/lib/pages";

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
        background: "#111111",
        color: "#ffffff",
        fontFamily: "Inter",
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

  const inter = await readFile(
    path.join(process.cwd(), "assets", "inter-500.ttf"),
  );
  const title = segments.length === 0 ? getPage(HOME_SLUG).heading : document.title;
  return new ImageResponse(<Card title={title} />, {
    ...SIZE,
    fonts: [{ name: "Inter", data: inter, weight: 500 }],
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
  });
}
