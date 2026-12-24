import { LOGOS } from "./logos";

/** Every icon on the shelf, on a 64 unit grid. Each is complete when it stands still. */
export const MARKS: Readonly<Record<string, React.ReactNode>> = {
  ...LOGOS,
  signature: (
    <>
      <path d="M44 22c-1-6-6-9-12-9-7 0-12 4-12 10 0 13 25 6 25 18 0 7-6 11-13 11s-13-4-13-11" className="line dim" />
      <path
        d="M44 22c-1-6-6-9-12-9-7 0-12 4-12 10 0 13 25 6 25 18 0 7-6 11-13 11s-13-4-13-11"
        pathLength={100}
        className="line line--thick mark__thought"
      />
    </>
  ),
  writing: (
    <>
      <path d="M14 20h36M14 32h36M14 46q4-8 8 0t8 0 8 0h6" className="line dim" />
      <path d="M14 46q4-8 8 0t8 0 8 0h6" pathLength={100} className="line line--thick mark__thought" />
    </>
  ),
  ontoly: (
    <>
      <path d="M18 20H46M18 20L32 46M46 20L32 46" className="line dim" />
      <circle cx="18" cy="20" r="6.5" className="mark__node" />
      <circle cx="46" cy="20" r="6.5" className="mark__node" />
      <circle cx="32" cy="46" r="6.5" className="mark__node" />
    </>
  ),
  ghost: (
    <g className="mark__body">
      <path d="M16 50V28a16 16 0 0 1 32 0v22l-5.33-4-5.34 4L32 46l-5.33 4-5.34-4z" />
      <g className="cut mark__eyes">
        <ellipse cx="26" cy="28" rx="2.75" ry="4" />
        <ellipse cx="38" cy="28" rx="2.75" ry="4" />
      </g>
    </g>
  ),
  niche: (
    <>
      <rect x="8" y="14" width="48" height="33" rx="5" className="line dim" />
      <path d="M5 52h54" className="line dim" />
      <rect x="25" y="14" width="14" height="6" rx="3" className="mark__island" />
      <g className="cut mark__bars">
        <rect x="24" y="19" width="2.5" height="7" rx="1.25" />
        <rect x="28.5" y="19" width="2.5" height="7" rx="1.25" />
        <rect x="33" y="19" width="2.5" height="7" rx="1.25" />
        <rect x="37.5" y="19" width="2.5" height="7" rx="1.25" />
      </g>
    </>
  ),
  "render-my-email": (
    <>
      <rect x="11" y="24" width="42" height="28" rx="4" className="dim" />
      <rect x="18" y="26" width="28" height="22" rx="2" className="mark__letter" />
      <path d="M11 32l21 13 21-13v16a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" className="mark__pocket" />
      <path d="M12 25h40L32 40z" className="mark__flap" />
    </>
  ),
  handoff: (
    <>
      <rect x="9" y="15" width="18" height="34" rx="4.5" className="line" />
      <rect x="37" y="15" width="18" height="34" rx="4.5" className="line dim" />
      <rect x="13.5" y="27" width="9" height="10" rx="2.5" className="mark__state" />
    </>
  ),
  nonlinear: (
    <>
      <path d="M7 44C18 4 34 8 28 30S8 56 24 52 44 10 50 20 34 44 57 40" className="line dim" />
      <path
        d="M7 44C18 4 34 8 28 30S8 56 24 52 44 10 50 20 34 44 57 40"
        pathLength={100}
        className="line line--thick mark__thought"
      />
    </>
  ),
  "clinical-receipt": (
    <g className="mark__paper">
      <path d="M17 10h30v44l-5-4-5 4-5-4-5 4-5-4-5 4z" />
      <path d="M23 18h18M23 24h11" className="line cut-line" />
      <path d="M24 37l6 6 11-12" pathLength={100} className="line line--thick cut-line mark__check" />
    </g>
  ),
  local: (
    <>
      <path
        d="M14 11h22a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H20l-7 6v-6.2A5 5 0 0 1 9 26V16a5 5 0 0 1 5-5z"
        className="mark__said"
      />
      <path
        d="M50 29H31a5 5 0 0 0-5 5v9a5 5 0 0 0 5 5h13l7 6v-6.2a5 5 0 0 0 4-4.8v-9a5 5 0 0 0-5-5z"
        className="mark__reply"
      />
    </>
  ),
  "agnostic-web-ble": (
    <>
      <path d="M23 23l18 18-9 9V14l9 9-18 18" className="line line--thick" />
      <path d="M17 26a10 10 0 0 0 0 12M47 26a10 10 0 0 1 0 12" className="line mark__wave" />
      <path d="M11 21a19 19 0 0 0 0 22M53 21a19 19 0 0 1 0 22" className="line dim mark__wave mark__wave--far" />
    </>
  ),
  "same-state": (
    <>
      <circle cx="24" cy="32" r="15" className="line mark__model" />
      <circle cx="40" cy="32" r="15" className="line dim mark__model mark__model--other" />
      <circle cx="32" cy="32" r="4.5" />
    </>
  ),
  "fyrmira-schema": (
    <>
      <path d="M22 32H30C36 32 32 14 42 14M22 32H42M30 32C36 32 32 50 42 50" className="line dim" />
      <rect x="8" y="24" width="16" height="16" rx="4" />
      <rect x="42" y="8" width="12" height="12" rx="3" className="mark__output" />
      <rect x="42" y="26" width="12" height="12" rx="3" className="mark__output" />
      <rect x="42" y="44" width="12" height="12" rx="3" className="mark__output" />
    </>
  ),
  "durable-local": (
    <>
      <g className="mark__refresh">
        <path d="M50 32a18 18 0 1 1-5.3-12.7" className="line" />
        <path d="M46 10v11H35" className="line" />
      </g>
      <rect x="24.5" y="24.5" width="15" height="15" rx="4" />
    </>
  ),
};
