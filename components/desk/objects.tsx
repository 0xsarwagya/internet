import { BOOK, DRAFT, FILM, FOOTBALL, JOURNEY, TAPE } from "@/content/desk";

export function ArrivalsBoard() {
  return (
    <div className="board">
      <p className="board__title">Arrivals</p>
      <ul>
        {JOURNEY.map(({ place, when }) => (
          <li key={place} className="board__row">
            <span>{place}</span>
            <span>{when}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Cassette() {
  return (
    <div className="cassette">
      <p className="cassette__label">
        {TAPE.artist}
        <span>{TAPE.mood}</span>
      </p>
      <div className="cassette__window">
        <span className="cassette__reel" />
        <span className="cassette__reel" />
      </div>
    </div>
  );
}

export function DraftNote() {
  return (
    <div className="draft">
      {DRAFT.map((line) => (
        <p key={line}>
          <span className="draft__line">{line}</span>
        </p>
      ))}
    </div>
  );
}

export function FilmSlate() {
  return (
    <div className="slate">
      <span className="slate__stick" />
      <span className="slate__hinge" />
      <div className="slate__body">
        <p className="slate__titles">{FILM.titles.join(", ")}</p>
        <p>{FILM.role}</p>
        <p>{FILM.note}</p>
      </div>
    </div>
  );
}

export function Book() {
  return (
    <div className="book">
      <p className="book__page">{BOOK.note}</p>
      <div className="book__cover">
        <p>{BOOK.title}</p>
        <p>{BOOK.author}</p>
      </div>
    </div>
  );
}

export function MatchTicket() {
  return (
    <div className="ticket">
      <div className="ticket__main">
        <p className="ticket__team">{FOOTBALL.team}</p>
        <p>{FOOTBALL.claim}</p>
      </div>
      <p className="ticket__stub">{FOOTBALL.note}</p>
    </div>
  );
}

export function Parcel({ projectCount }: { projectCount: number }) {
  return (
    <div className="parcel">
      <div className="parcel__label">
        <p>To: the internet</p>
        <p>{projectCount} open-source projects</p>
      </div>
      <span className="parcel__stamp">Shipped</span>
    </div>
  );
}
