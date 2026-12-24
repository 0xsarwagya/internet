# Synchronized project content

This directory contains synchronized project content.

Do not edit files here manually.

Canonical content lives in each project repository and arrives here through
the publishing pipeline (`pnpm oss:sync:all`, or each project's
`publish-site.yml` workflow). Projects without a `site/` folder keep theirs in `oss/`. Any manual edit will be overwritten by the next
sync.
