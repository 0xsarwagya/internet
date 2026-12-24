export function Callout({
  type = "note",
  children,
}: {
  type?: "note" | "warning";
  children: React.ReactNode;
}) {
  return (
    <aside className="rounded-lg bg-wash p-5 [&_p+p]:mt-3">
      <p className="mb-1 font-medium text-ink">{type === "warning" ? "Warning" : "Note"}</p>
      {children}
    </aside>
  );
}
