export type LayerId = "regions" | "networks" | "synapse";

/** How far the brain is turned, in radians. */
export type View = { turn: number; tilt: number };

export type BrainTopic = {
  id: string;
  title: string;
  /** What it does in any brain. */
  role: string;
  /** What ADHD research reports about it. */
  finding?: string;
  /** Atlas names, without the hemisphere. */
  structures: readonly string[];
  view: View;
};

export type BrainLayer = { id: LayerId; title: string; summary: string; topics: readonly BrainTopic[] };

export type Source = { label: string; url: string };

export const RESTING_VIEW: View = { turn: 2, tilt: 0.12 };

const REGIONS: BrainLayer = {
  id: "regions",
  title: "Whole brain",
  summary:
    "Five structures that come up again and again in ADHD research. None of them is ‘the ADHD part’.",
  topics: [
    {
      id: "prefrontal",
      title: "Prefrontal cortex",
      role: "Holds a plan in mind, keeps attention on it and stops the wrong move before it happens.",
      finding:
        "In children with ADHD, the surface of the frontal cortex is slightly smaller on average. The same study didn’t find that in adults.",
      structures: [
        "superiorfrontal",
        "rostralmiddlefrontal",
        "parstriangularis",
        "parsorbitalis",
        "lateralorbitofrontal",
        "medialorbitofrontal",
        "frontalpole",
      ],
      view: { turn: 2.4, tilt: 0.1 },
    },
    {
      id: "cingulate",
      title: "Anterior cingulate cortex",
      role: "Notices mistakes and conflicting signals, and helps decide where effort should go.",
      finding: "Its surface is also slightly smaller on average in children with ADHD.",
      structures: ["caudalanteriorcingulate", "rostralanteriorcingulate"],
      view: { turn: 1.75, tilt: 0.05 },
    },
    {
      id: "striatum",
      title: "Striatum",
      role: "Weighs up rewards, picks the next action and turns repetition into habit.",
      finding: "Slightly smaller on average, and mostly in children.",
      structures: ["Caudate", "Putamen", "Accumbens-area"],
      view: { turn: 2.1, tilt: 0.2 },
    },
    {
      id: "cerebellum",
      title: "Cerebellum",
      role: "Times and coordinates movement, and predicts what comes next. It seems to do some of that for thinking too.",
      finding:
        "A study that followed 291 children and teenagers found it about 3.5% smaller on average with ADHD.",
      structures: ["Cerebellum-Cortex"],
      view: { turn: 0.9, tilt: -0.12 },
    },
    {
      id: "hippocampus",
      title: "Hippocampus",
      role: "Forms new memories and ties them to where and when they happened.",
      finding: "Slightly smaller on average, by an amount far too small to see in one person.",
      structures: ["Hippocampus"],
      view: { turn: 1.5, tilt: 0 },
    },
  ],
};

const NETWORKS: BrainLayer = {
  id: "networks",
  title: "Networks",
  summary:
    "The interesting part is how regions work together. The first two networks tend to take turns: when one gets busy, the other goes quiet.",
  topics: [
    {
      id: "default-mode",
      title: "Default mode network",
      role: "Busy when thoughts turn inward: remembering, imagining, wandering off.",
      finding:
        "In the largest scans of young people with ADHD, it was slightly less separate from networks that handle attention. The differences were small, and earlier studies disagree with each other.",
      structures: [
        "medialorbitofrontal",
        "rostralanteriorcingulate",
        "posteriorcingulate",
        "isthmuscingulate",
        "precuneus",
        "inferiorparietal",
      ],
      view: { turn: 1.3, tilt: 0.1 },
    },
    {
      id: "executive",
      title: "Executive control network",
      role: "Keeps a goal in mind and works through the steps.",
      finding:
        "How well it holds attention against wandering thoughts is one of the main questions in ADHD research.",
      structures: ["rostralmiddlefrontal", "caudalmiddlefrontal", "inferiorparietal"],
      view: { turn: 1.9, tilt: 0.25 },
    },
    {
      id: "salience",
      title: "Salience network",
      role: "Picks out what matters right now, and is thought to help switch between the other two.",
      finding: "Switching between inner and outer attention is where ADHD research often looks.",
      structures: ["insula", "caudalanteriorcingulate"],
      view: { turn: 2.05, tilt: 0.05 },
    },
  ],
};

const SYNAPSE: BrainLayer = {
  id: "synapse",
  title: "Neurons",
  summary:
    "Between two neurons there is a gap. One side releases a messenger, the other side picks it up, and transporters carry the rest back.",
  topics: [
    {
      id: "dopamine",
      title: "Dopamine",
      role: "Part of reward, motivation and choosing what to do next.",
      finding:
        "It is involved in ADHD, but ‘ADHD means low dopamine’ is too simple. A 2024 review found limited evidence for a plain shortage.",
      structures: [],
      view: RESTING_VIEW,
    },
    {
      id: "norepinephrine",
      title: "Norepinephrine",
      role: "Part of alertness, and of keeping attention steady.",
      finding: "Some ADHD medicines act mainly on this messenger rather than on dopamine.",
      structures: [],
      view: RESTING_VIEW,
    },
    {
      id: "stimulants",
      title: "With a stimulant",
      role: "Methylphenidate blocks the transporters, so both messengers stay in the gap for longer.",
      finding: "Amphetamine medicines do that too, and also push more of the messenger out.",
      structures: [],
      view: RESTING_VIEW,
    },
  ],
};

export const BRAIN_LAYERS: readonly BrainLayer[] = [REGIONS, NETWORKS, SYNAPSE];

export const BRAIN_MESSAGE =
  "ADHD is a difference in how spread-out brain systems develop, talk to each other and regulate behaviour. It isn’t a broken brain.";

export const BRAIN_LIMITS =
  "These are averages across thousands of people. No scan can tell whether one person has ADHD, and this drawing isn’t a scan of mine. The outlines are approximate too, because they follow an atlas of folds rather than of function.";

export const BRAIN_SOURCES: readonly Source[] = [
  {
    label: "Cortex in ADHD, 4,180 people (Hoogman and others, 2019)",
    url: "https://doi.org/10.1176/appi.ajp.2019.18091033",
  },
  {
    label: "Deeper structures in ADHD, 3,242 people (Hoogman and others, 2017)",
    url: "https://pubmed.ncbi.nlm.nih.gov/28219628/",
  },
  {
    label: "The cerebellum over time, 291 people (Castellanos and others, 2002)",
    url: "https://doi.org/10.1001/jama.288.14.1740",
  },
  {
    label: "The default mode network in ADHD (Norman and others, 2023)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9751118/",
  },
  {
    label: "Two networks that take turns (Fox and others, 2005)",
    url: "https://doi.org/10.1073/pnas.0504136102",
  },
  {
    label: "Salience and switching (Menon and Uddin, 2010)",
    url: "https://doi.org/10.1007/s00429-010-0262-0",
  },
  {
    label: "How stimulants work (Faraone, 2018)",
    url: "https://doi.org/10.1016/j.neubiorev.2018.02.001",
  },
  {
    label: "Why a scan can’t diagnose ADHD (World Federation of ADHD, 2021)",
    url: "https://doi.org/10.1016/j.neubiorev.2021.01.022",
  },
  {
    label: "The dopamine hypothesis, reviewed (MacDonald and others, 2024)",
    url: "https://doi.org/10.3389/fpsyt.2024.1492126",
  },
];

export const describeTopic = ({ role, finding }: BrainTopic) => [role, finding].filter(Boolean).join(" ");
