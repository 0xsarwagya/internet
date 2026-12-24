import { CodeBlock } from "./code-block";

export function CommandLine({ command }: { command: string }) {
  return (
    <CodeBlock data-language="sh">
      <code>{command}</code>
    </CodeBlock>
  );
}

export function Install({ package: packageName }: { package: string }) {
  return <CommandLine command={`pnpm add ${packageName}`} />;
}
