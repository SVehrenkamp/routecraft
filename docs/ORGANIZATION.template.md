# Routecraft organization brief

Copy this file to `.routecraft/organization.md` at the repository root in the internal checkout. Keep this template generic. Use the brief to resume work across sessions. It is a working document for people and agents, with no runtime effect.

## Scope and evidence

- Internal audience and the decision learners must defend
- Training distribution boundary and approved source repositories
- Routecraft baseline commit and internal branch
- Internal product route, supported markets and entry paths in scope
- Last reviewed date and owner for open questions

For each important finding, cite an approved path and symbol or document section with its revision or date. Use **Observed**, **Documented**, **Proposed** or **Unknown**. Keep contradictory evidence visible. Record synthetic examples in place of customer data, cookie values or raw traces.

| ID | Finding | Status | Source and revision | Owner or missing evidence |
| --- | --- | --- | --- | --- |
| E1 | Which product facts require a completed location decision? | Unknown | | |
| E2 | Who establishes and persists missing visitor identity? | Unknown | | |
| E3 | Which brand assets may appear in a downloadable lab? | Unknown | | |

## Language and visual identity

| Existing example | Internal term | Meaning and distinctions | Evidence ID | Surfaces to change |
| --- | --- | --- | --- | --- |
| Routecraft / App Router Odyssey | | Training product and course title | | Header, artwork, metadata, exports |
| Northstar / Atlas Jacket | | Fictional retailer and sample product | | Fixtures, SEO, exercises, assertions |
| Page API / block registry | | Document source and renderer ownership | | Lessons, code, timeline |
| Preferred store | | Selection, persistence and precedence | | Session controls, policy, hints |
| Same-day delivery store | | Session lifetime and fulfillment eligibility | | Resolver, timeline, checkpoints |
| Visitor ID / member persona | | Attribution versus authenticated identity | | Context exercise, trace, glossary |

Add approved logo variants, typography, colors, component equivalents, motion rules and voice examples. Identify which workshop RPG elements to retain. Keep interface copy separate from stable IDs, JSON field names and framework symbols.

## Technology and request path

| Area | Current implementation | Intended change | Evidence ID |
| --- | --- | --- | --- |
| Runtime, framework versions, build and hosting | | | |
| Direct entry, client navigation, middleware and redirects | | | |
| Account authority, visitor attribution and cookie writers | | | |
| Store resolver, time budget and fallback policy | | | |
| Configuration schema, required blocks and optional content | | | |
| Query hydration, refetch rules, providers and local state | | | |
| Cache scopes, invalidation, CDN behavior and stream buffering | | | |
| Public metadata, crawler status and canonical rules | | | |
| Performance measures, rollout cohorts and rollback owner | | | |

Draw the current request path below. Mark blocking edges, parallel work, the first reliable product facts and the first reliable delivery promise. Draw a separate proposed path where it differs. Identify facts such as price that may vary by store. Label fixture timings and actual measurements separately.

## Scenarios for the first exercise

| Synthetic case | Expected identity source | Store decision and source | Can product render? | Expected evidence |
| --- | --- | --- | --- | --- |
| Anonymous, no cookies | | | | |
| Preferred store only, new delivery session | | | | |
| Member, conflicting store hints, changed visitor ID | | | | |
| Resolver times out or returns a temporary error | | | | |
| Same SKU and visitor attribution, different session store | | | | |

## Next agent session

- Three consequential differences from Routecraft and their evidence IDs
- First exercise, lesson UID, files affected and expected failing behavior
- What learners should observe before and after the change
- Engineering trade-off, business implication and rollback signal
- Completed edits, tested commit, commands, results and checks still outstanding
- Open decisions, the source that would resolve each one and the next concrete task
