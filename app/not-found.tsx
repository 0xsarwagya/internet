import Link from "next/link";

import { Masthead } from "@/components/ui/masthead";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Masthead heading="Nothing here." />
      <div className="frame">
        <div className="prose">
          <p>
            This address has no page. It may have moved, or it never existed. The{" "}
            <Link href="/archive">archive</Link> lists everything that does.
          </p>
        </div>
      </div>
    </>
  );
}
