# Contributing

This is a personal website, so contributions have a narrow but real lane.

**Welcome:** bug fixes, accessibility and performance improvements, security
patches, and corrections to anything broken (dead links, rendering glitches,
build failures).

**Not looking for:** new features, redesigns, or edits to the writing under
`content/`. The words are the point of the site.

## Setup

```sh
pnpm install
pnpm dev     # http://localhost:6969
```

Before opening a PR:

```sh
pnpm lint && pnpm check-types && pnpm test && pnpm build
```

Then, with `pnpm start` running, `pnpm smoke` checks every page, link and format.

Keep commits small and atomic, in the style of the existing history.
