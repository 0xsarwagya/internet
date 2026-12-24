export function Section({
  heading,
  aside,
  children,
}: {
  heading: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="section">
      <div className="section__aside">
        <h2 className="section__heading">{heading}</h2>
        {aside ? <div className="mt-3 max-w-[22rem] text-stone">{aside}</div> : null}
      </div>
      <div className="section__body">{children}</div>
    </section>
  );
}
