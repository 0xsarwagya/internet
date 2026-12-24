const LONG_HEADING_LENGTH = 24;

export function Masthead({ heading, details }: { heading: string; details?: React.ReactNode }) {
  const isLong = heading.length > LONG_HEADING_LENGTH;
  return (
    <header className="night border-b border-line">
      <div className="masthead__inner frame">
        <h1 className={isLong ? "masthead__heading--long" : "masthead__heading"}>{heading}</h1>
        {details ? <div className="masthead__details">{details}</div> : null}
      </div>
    </header>
  );
}
