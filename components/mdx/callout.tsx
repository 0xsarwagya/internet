export function Callout({
  type = "note",
  children,
}: {
  type?: "note" | "warning";
  children: React.ReactNode;
}) {
  return (
    <aside className="border border-line p-5 [&_p+p]:mt-3">
      <p className="mb-2 font-display font-medium">{type === "warning" ? "Warning" : "Note"}</p>
      {children}
    </aside>
  );
}
