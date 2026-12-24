import Image from "next/image";

import { COUNTRIES, CURRENT_PLACE, type Country } from "@/content/places";

const FLAG_SIZE = 32;

function Flag({ country, alt }: { country: Country; alt: string }) {
  const source = `/flags/${country.code}.svg`;
  return <Image src={source} alt={alt} width={FLAG_SIZE} height={FLAG_SIZE} loading="eager" className="flag" />;
}

export function Whereabouts() {
  const { city, country } = CURRENT_PLACE;
  return (
    <section className="whereabouts" aria-label="Where I am">
      <div>
        <p className="whereabouts__label">
          <Flag country={country} alt="" />
          Currently in
        </p>
        <p className="whereabouts__place">
          {city}, {country.name}
        </p>
      </div>
      <div>
        <p className="whereabouts__label">
          <strong>{COUNTRIES.length}</strong> countries
        </p>
        <ul className="whereabouts__countries">
          {COUNTRIES.map((visited) => (
            <li key={visited.code} title={visited.name}>
              <Flag country={visited} alt={visited.name} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
