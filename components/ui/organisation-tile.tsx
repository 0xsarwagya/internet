const MARK_FILES: Readonly<Record<string, string>> = {
  Actimi: "actimi",
  Vestcodes: "vestcodes",
  "Fraunhofer-Gesellschaft": "fraunhofer",
  "Fraunhofer IZFP": "fraunhofer",
  Airbus: "airbus",
  Esportzvio: "esportzvio",
  SAP: "sap",
  "GDSC Saarland University": "google",
  "Deutsche Bahn": "deutschebahn",
  Cisco: "cisco",
  AICTE: "aicte",
  "Technical University of Munich": "tum",
  "Saarland University": "saarland-university",
  "Heimvolkshochschule Mariaspring": "mariaspring",
};

/** An employer's or school's mark, or its first letter where there is none to show. */
export function OrganisationTile({ name }: { name: string }) {
  const markFile = MARK_FILES[name];
  if (!markFile) {
    return (
      <span className="icon-tile icon-tile--initial" aria-hidden>
        {name.charAt(0)}
      </span>
    );
  }
  return (
    <span className="icon-tile" aria-hidden>
      <span className="icon-tile__logo" style={{ maskImage: `url(/logos/${markFile}.svg)` }} />
    </span>
  );
}
