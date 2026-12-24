import { getProjectsOnShelf } from "@/lib/projects";

import { Desk, type DeskItem } from "./desk";
import { ArrivalsBoard, Book, Cassette, DraftNote, FilmSlate, MatchTicket, Parcel } from "./objects";

const ITEMS: readonly DeskItem[] = [
  {
    id: "board",
    href: "/about",
    label: "Where I have lived: Muzaffarpur, Mariaspring, Saarbrücken and now Ludwigsburg",
    anchor: { x: 165, y: 130 },
    object: <ArrivalsBoard />,
  },
  {
    id: "cassette",
    href: "/about",
    label: "On rotation: Peter Cat Recording Co., for late trains",
    anchor: { x: 760, y: 105 },
    object: <Cassette />,
  },
  {
    id: "draft",
    href: "/writing",
    label: "Writing: some days a paragraph, some days a system, mostly another draft",
    anchor: { x: 470, y: 90 },
    object: <DraftNote />,
  },
  {
    id: "slate",
    href: "https://www.imdb.com/name/nm16137305",
    label: "Film: additional crew on Panchayat and Bhakshak, on IMDb",
    anchor: { x: 905, y: 320 },
    object: <FilmSlate />,
  },
  {
    id: "ticket",
    href: "/writing/the-future-of-german-football-arrived",
    label: "Football: sixteen years supporting Germany",
    anchor: { x: 425, y: 300 },
    object: <MatchTicket />,
  },
  {
    id: "book",
    href: "/about",
    label: "Reading: The Beginning of Infinity by David Deutsch",
    anchor: { x: 680, y: 315 },
    object: <Book />,
  },
  {
    id: "parcel",
    href: "/open-source",
    label: "Open source, shipped to the internet",
    anchor: { x: 150, y: 335 },
    object: <Parcel projectCount={getProjectsOnShelf("open-source").length} />,
  },
];

export function LifeDesk() {
  return <Desk items={ITEMS} />;
}
