---
status: accepted
---

# A published book keeps its address

The app downloads its optional books after installation. It read them from
GitHub at the tip of `main`, so a book file that changed shape, moved or was
deleted broke the download in every installed version at once.

The Cloudflare worker of the party quiz ([ADR 0031](0031-a-live-party-runs-in-one-durable-object.md))
now serves them as static assets, in a folder for each version:
`/books/v1/data/books/siyar.json`. `BOOK_VERSION` in `shared/bookVersion.ts` is
the current version. A folder holds the last bytes `main` had for each book while
that version was current, books deleted since included.

- A corrected word keeps the version, and the correction reaches the same address.
- A change that an installed app cannot read raises `BOOK_VERSION` in the same
  pull request. The older folder then stays as it was.

A deploy replaces the worker's whole set of assets, so a file missing from it
stops downloading. `party/scripts/bookAssets.mjs` therefore writes the full set
from the history of `main` before every deploy. Two services deploy this worker,
`party-deploy.yml` and Cloudflare's own Workers Builds, and either may hold a
shallow checkout. The script clones the history itself, and `wrangler.toml` runs
it, so both publish the same files. If the clone fails, the deploy fails and the
live files stay. `wrangler dev` reads the last local commit instead.

## Considered options

- An address with a hash of each file. The app would need a list of hashes, and
  a corrected word would reach nobody until the app itself was updated.
- R2, Cloudflare's object storage, where a file stays until it is deleted. It
  needs a bucket, a wider token and an upload step, for about 50 MB that the
  worker already holds without them.

## Consequences

Requests for static assets are free and unlimited, and they do not use the
100,000 daily requests the group quiz shares. The limits, read on 2026-12-23,
are 20,000 files of at most 25 MiB each; the largest book is 11 MB.

Rewriting the history of `main` would remove published addresses. Moving the
books to another folder needs that folder added to the script, and
`shared/bookVersion.ts` cannot move without it either.
