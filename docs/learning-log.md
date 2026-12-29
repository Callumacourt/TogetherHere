# Learning log

Claude adds one line per real concept covered, so later sessions can revisit it (spaced retrieval).
Format: `YYYY-MM-DD | concept | what was tricky / key takeaway | revisit?`

| Date | Concept | Tricky part / takeaway | Revisit |
|------|---------|------------------------|---------|
| 2026-12-18 | Test data factories + object spread | Spread only merges the top level; overrides for nested `coords` must be spread *inside* `coords` | yes |
| 2026-12-18 | Tests that pass for the wrong reason | Tests went green with wrong expectations (factory bug) and some tests changed radius instead of accuracy. Change one variable per test and watch it fail first | yes |
| 2026-12-18 | Mocking boundaries vs testing implementation | Fake what you don't own (GPS/OS); assert on outcomes, not internals. Mocks encode assumptions, so real-device checks are still needed | later |
| 2026-12-29 | Computed but never consumed | `clusters` was built in the hook but Map rendered raw `noteFeatures`. "Find All References" on a value shows if anything uses it | later |
| 2026-12-29 | Stale closure + state as a snapshot | `useCallback(..., [])` froze `notes` as `[]`; logging right after `setState` shows the old value. Log on the next render instead | yes |
| 2026-12-29 | Name shadowing in SQL functions | Params `lat`/`lng` matched column names, so the column won and every note was "within 25 m". Prefix params (`p_`) | yes |
| 2026-12-29 | Types are claims, not checks | `audioUrl` vs actual `audiourl`, `duration_s` null; mixed URL/path storage. Log real data, consider generated Supabase types | yes |
| 2026-12-29 | Falsy trap | `!lat` rejects 0 (Greenwich is lng 0). Use `Number.isFinite` | later |
