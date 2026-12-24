/** The pieces every scene is built from. */
export function Pane({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`pane ${className}`}>
      <p className="pane__title">{title}</p>
      <div className="pane__body">{children}</div>
    </div>
  );
}

export function Wire({ label }: { label: string }) {
  return (
    <div className="wire">
      <span>{label}</span>
    </div>
  );
}
