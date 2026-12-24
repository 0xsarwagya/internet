type SectionProps = { heading: string; aside?: React.ReactNode; children: React.ReactNode };

export function Section({ heading, aside, children }: SectionProps) {
  return (
    <section className="section">
      <div className="section__top">
        <h2>{heading}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
