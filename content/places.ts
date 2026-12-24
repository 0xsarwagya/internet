export type Country = { code: string; name: string };

const GERMANY: Country = { code: "de", name: "Germany" };

export const CURRENT_PLACE = { city: "Ludwigsburg", country: GERMANY };

export const COUNTRIES: readonly Country[] = [
  GERMANY,
  { code: "fr", name: "France" },
  { code: "np", name: "Nepal" },
  { code: "in", name: "India" },
  { code: "lu", name: "Luxembourg" },
];
