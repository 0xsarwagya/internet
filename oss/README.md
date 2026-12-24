# Project sites

`sources.json` lists the public repositories whose docs this site carries. `pnpm oss:sync:all`
fetches each one and writes a snapshot to `content/workshop`.

A project with a `site/` folder of its own needs nothing here. For the others, a folder in this
directory holds `manifest.json`, `landing.mdx` and any extra `docs/` pages. Edit those here, never in
`content/workshop`.
