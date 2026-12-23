---
status: accepted
---

# A published book keeps its address

The app downloads its optional books after installation. It read them from
GitHub at the tip of `main`, so a change to a book file reached every installed
version at once, including one that could not read a new shape.

The Cloudflare worker of the party quiz ([ADR 0031](0031-a-live-party-runs-in-one-durable-object.md))
now serves every version of `data/books/*.json` that `main` has held, as static
assets. The address holds the start of git's own hash of the file:
`/books/siyar.27f26c05ccf1.json`. A changed book gets a new address, and the old
one keeps answering with the old bytes.

A deploy replaces the worker's whole set of assets, so a file missing from it
stops downloading. `party/scripts/bookAssets.mjs` therefore writes the full set
from the history of `main` before every deploy. Two services deploy this worker,
`party-deploy.yml` and Cloudflare's own Workers Builds, and either may hold a
shallow checkout. The script clones the history itself, and `wrangler.toml` runs
it, so both publish the same files. If the clone fails, the deploy fails and the
live files stay. `wrangler dev` reads the local checkout instead.

## Considered options

- One address per book, always the newest file. This is what GitHub gave us, and
  it breaks older versions of the app when a file's shape changes.
- R2 storage, where a file stays until it is deleted. It needs a bucket, a wider
  token and an upload step, for about 30 MB.
- A committed list of versions. Someone has to remember to extend it, and git
  already holds the same list.

## Consequences

Requests for static assets are free and unlimited, and they do not use the
100,000 daily requests the group quiz shares. The limits, read on 2026-12-23,
are 20,000 files of at most 25 MiB each; the largest book is 7 MB.

Rewriting the history of `main` would remove published addresses. Moving the
books out of `data/books` needs a change to the script first, so that both
folders are read.
