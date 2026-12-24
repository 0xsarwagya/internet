export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: "note" | "info" | "warn" | "warning";
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="callout">
      <p className="callout__title">{title ?? (type.startsWith("warn") ? "Warning" : "Note")}</p>
      {children}
    </aside>
  );
}
