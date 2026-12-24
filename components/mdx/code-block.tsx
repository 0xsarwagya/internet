import { CopyButton } from "./copy-button";

type CodeBlockProps = React.ComponentProps<"pre"> & { "data-language"?: string; "data-title"?: string };

const LANGUAGE_NAMES: Record<string, string> = { bash: "sh", shell: "sh", typescript: "ts", text: "output" };

export function CodeBlock({
  "data-language": language = "text",
  "data-title": title,
  ...preProps
}: CodeBlockProps) {
  return (
    <figure className="code">
      <figcaption className="code__bar">
        <span>{title ?? LANGUAGE_NAMES[language] ?? language}</span>
        <CopyButton />
      </figcaption>
      <pre tabIndex={0} {...preProps} />
    </figure>
  );
}
