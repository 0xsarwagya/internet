"use client";

import { useState } from "react";

const CONFIRMATION_MS = 1600;

/** Copies the code block it sits in. */
export function CopyButton() {
  const [isCopied, setIsCopied] = useState(false);

  async function copyCode({ currentTarget }: React.MouseEvent<HTMLButtonElement>) {
    const code = currentTarget.closest(".code")?.querySelector("code")?.textContent ?? "";
    await navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), CONFIRMATION_MS);
  }

  return (
    <button type="button" className="code__copy" onClick={copyCode}>
      {isCopied ? "Copied" : "Copy"}
      <span className="sr-only"> code</span>
    </button>
  );
}
