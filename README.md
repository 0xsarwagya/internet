# internet

My corner of it: [sarwagya.wtf](https://sarwagya.wtf).

One Next.js site that holds the products, engineering, open source, experiments,
research and writing I think are worth keeping.

## Where things live

```
content/
  pages/         the text of Home, Work, About, Now, Uses and the rest
  projects/      one file per project or experiment
  essays/        engineering essays          → /writing/<slug>
  takes/         opinions                    → /writing/<slug>
  margins/       short notes, by year        → /writing/<slug>
  experiments/   long-form experiment pages  → /experiments/<slug>
  workshop/      open-source project docs, synchronized from their repositories
app/             routes
components/      interface
lib/             content readers, the document registry, redirects, metadata
```

Publishing is adding an `.mdx` file. Its frontmatter is checked at build time, and
the page, the archive, the sitemap, the feed, `llms.txt`, the Markdown version and
the content API all pick it up from the same registry (`lib/documents.ts`).

`content/workshop` is written by `scripts/oss-sync.mjs` from each project's own
repository. Change it there, not here.

## For machines

- Any page as Markdown: add `.md`, or send `Accept: text/markdown`
- `/llms.txt`, `/llms-full.txt`, `/api/v1/content`, `/openapi.json`, `/feed.xml`, `/sitemap.xml`

## Old addresses

`eng.`, `bakaiti.`, `oss.`, `me.` and `nonlinear.sarwagya.wtf` redirect here. The
table is in `lib/legacy.mjs`.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:6969
pnpm test
pnpm build && pnpm start
pnpm smoke    # against the running site
```

Pushing to `main` deploys to Vercel through `.github/workflows/deploy.yml`.

## License

The **code** is [MIT](./LICENSE). The **words, photographs, and the person** are
not: everything in `content/` and `public/photography/` stays all rights reserved.
See [LICENSE-content.md](./LICENSE-content.md). Learn from the code, build your own
corner with it; don't republish mine.
