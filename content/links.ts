export type Profile = { label: string; url: string; icon: string };

/** Where else the author is, as the footer and /me list it. */
export const PROFILES: readonly Profile[] = [
  { label: "GitHub", url: "https://github.com/0xsarwagya", icon: "github" },
  { label: "npm", url: "https://www.npmjs.com/~0xsarwagya", icon: "npm" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/0xsarwagya", icon: "linkedin" },
  { label: "X", url: "https://twitter.com/0xsarwagya", icon: "x" },
  { label: "Hacker News", url: "https://news.ycombinator.com/user?id=0xsarwagya", icon: "ycombinator" },
  { label: "Instagram", url: "https://instagram.com/0xsarwagya", icon: "instagram" },
];

export const INVITATION = {
  heading: "Write to me",
  text: "A project, a role, or a question about something here: it all reaches the same inbox, and I answer it.",
};

export const FILM_PROFILE: Profile = { label: "IMDb", url: "https://www.imdb.com/name/nm16137305", icon: "imdb" };
