# Analytics · Evidence to decisions

Define activation as a user achieving value. Specify one event per meaningful transition with trigger, allowed fields, deduplication rule and owner. Use a short-lived local flow ID if needed. Avoid personal identifiers, free text, prices and client content.

For each funnel rate give numerator, eligible denominator, window and exclusion criteria. Count one activation per eligible flow. Preview, retries and rerenders must not inflate counts. Distinguish a requested print dialog from a confirmed export. Distinguish missing data from zero.

Default to a local test log or measurement specification. No remote tracking without authorization and relevant consent. Test one success path and one failure path. Predefine minimum sample, continue/stop thresholds and what happens if evidence remains inconclusive.
