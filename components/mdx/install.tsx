export function Install({ package: packageName }: { package: string }) {
  return (
    <pre>
      <code>pnpm add {packageName}</code>
    </pre>
  );
}
