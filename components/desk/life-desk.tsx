import { DESK_THINGS, type DeskThingId } from "@/content/desk";
import { getProjectsOnShelf } from "@/lib/projects";

import { Desk, type DeskItem } from "./desk";
import { ArrivalsBoard, Book, Cassette, DraftNote, FilmSlate, MatchTicket, Parcel } from "./objects";

const LOOKS: Readonly<Record<DeskThingId, Pick<DeskItem, "anchor" | "object">>> = {
  board: { anchor: { x: 165, y: 130 }, object: <ArrivalsBoard /> },
  cassette: { anchor: { x: 760, y: 105 }, object: <Cassette /> },
  draft: { anchor: { x: 470, y: 90 }, object: <DraftNote /> },
  slate: { anchor: { x: 905, y: 320 }, object: <FilmSlate /> },
  ticket: { anchor: { x: 425, y: 300 }, object: <MatchTicket /> },
  book: { anchor: { x: 680, y: 315 }, object: <Book /> },
  parcel: {
    anchor: { x: 150, y: 335 },
    object: <Parcel projectCount={getProjectsOnShelf("open-source").length} />,
  },
};

const ITEMS = DESK_THINGS.map((thing) => ({ ...thing, ...LOOKS[thing.id] }));

export function LifeDesk() {
  return <Desk items={ITEMS} />;
}
