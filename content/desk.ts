/** The things on the home page's desk, in the author's own words from the rest of the site. */
export const JOURNEY = [
  { place: "Muzaffarpur", when: "Home" },
  { place: "Mariaspring", when: "2022" },
  { place: "Saarbrücken", when: "2023" },
  { place: "Ludwigsburg", when: "Now" },
] as const;

export const TAPE = { artist: "Peter Cat Recording Co.", mood: "for late trains" };

export const DRAFT = ["Some days a paragraph.", "Some days a system.", "Mostly, another draft."] as const;

export const FILM = {
  titles: ["Panchayat", "Bhakshak"],
  role: "Additional crew",
  note: "Making Bihar sound like Bihar",
};

export const BOOK = {
  title: "The Beginning of Infinity",
  author: "David Deutsch",
  note: "Explanations, not observations, are the unit of progress.",
};

export const FOOTBALL = {
  team: "Germany",
  claim: "Sixteen years a supporter",
  note: "One slightly older man",
};

/** The things on the desk, in the order the thread visits them. */
export const DESK_THINGS = [
  { id: "board", href: "/about", label: "Where I have lived: Muzaffarpur, Mariaspring, Saarbrücken and now Ludwigsburg" },
  { id: "cassette", href: "/about", label: "On rotation: Peter Cat Recording Co., for late trains" },
  { id: "draft", href: "/writing", label: "Writing: some days a paragraph, some days a system, mostly another draft" },
  { id: "slate", href: "https://www.imdb.com/name/nm16137305", label: "Film: additional crew on Panchayat and Bhakshak, on IMDb" },
  { id: "ticket", href: "/writing/the-future-of-german-football-arrived", label: "Football: sixteen years supporting Germany" },
  { id: "book", href: "/about", label: "Reading: The Beginning of Infinity by David Deutsch" },
  { id: "parcel", href: "/open-source", label: "Open source, shipped to the internet" },
] as const;

export type DeskThingId = (typeof DESK_THINGS)[number]["id"];
