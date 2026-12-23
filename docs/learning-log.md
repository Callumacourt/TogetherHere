# Learning log

Claude adds one line per real concept covered, so later sessions can revisit it (spaced retrieval).
Format: `YYYY-MM-DD | concept | what was tricky / key takeaway | revisit?`

| Date | Concept | Tricky part / takeaway | Revisit |
|------|---------|------------------------|---------|
| 2026-12-18 | Test data factories + object spread | Spread only merges the top level; overrides for nested `coords` must be spread *inside* `coords` | yes |
| 2026-12-18 | Tests that pass for the wrong reason | Tests went green with wrong expectations (factory bug) and some tests changed radius instead of accuracy. Change one variable per test and watch it fail first | yes |
| 2026-12-18 | Mocking boundaries vs testing implementation | Fake what you don't own (GPS/OS); assert on outcomes, not internals. Mocks encode assumptions, so real-device checks are still needed | later |
