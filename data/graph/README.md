# Research inputs

Treat everything here as **unreviewed for production**. The app reads the production pipeline’s output. Only an approved change to production records can change what the app publishes.

- `readings/` saves selections and references so the [research build](../../scripts/graph/README.md) can replay them against the available sources, including units under `data/works/`.
- `decisions/` records how the research graph interprets or links those readings.
  `story-order.json` orders the stories and names their moments. The stories themselves are in `data/entities/events`.
- `holds/` keeps unresolved cases visible for review.
- The [title catalog](../entities/titles/) maps title IDs to historical names. The [glossary](../glossary/) holds approved classification values.

Keep the source, locator and available hashes with each reading. A matching hash identifies the input checked. Some place evidence consists of excerpts, so check the cited edition before using a claim beyond the excerpt. A successful replay or an earlier research review gives no approval to publish.
