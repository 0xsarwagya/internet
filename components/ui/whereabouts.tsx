import Image from "next/image";

import { COUNTRIES, CURRENT_PLACE, type Country } from "@/content/places";

const FLAG_SIZE = 32;

function Flag({ country }: { country: Country }) {
  const source = `/flags/${country.code}.svg`;
  return <Image src={source} alt={country.name} width={FLAG_SIZE} height={FLAG_SIZE} loading="eager" className="flag" />;
}

export function Whereabouts() {
  const { city, country } = CURRENT_PLACE;
  return (
    <section className="whereabouts" aria-label="Where I am">
      <div>
        <p>Currently in</p>
        <p className="whereabouts__place">
          {city}, {country.name}
        </p>
      </div>
      <div>
        <p>{COUNTRIES.length} countries</p>
        <ul className="whereabouts__countries">
          {COUNTRIES.map((visited) => (
            <li key={visited.code} title={visited.name}>
              <Flag country={visited} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
