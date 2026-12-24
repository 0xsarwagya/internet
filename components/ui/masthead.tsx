export function Masthead({ heading, details }: { heading: string; details?: React.ReactNode }) {
  return (
    <header className="masthead frame">
      <h1>{heading}</h1>
      {details ? <div className="masthead__details">{details}</div> : null}
    </header>
  );
}
