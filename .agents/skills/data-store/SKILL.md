---
name: data-store
description: Own the three-store data architecture for Idea 7 (blob / tabular / graph) and the projection from raw records to the book view. Every fact in the book must trace: blob (raw, read-only) → tabular (fields with source+destination) → book view (the page schema as a projection). Use this skill whenever storing, reading, or projecting relationship data; never read blob directly for rendering.
---

# Data Store — blob / tabular / graph, and the Book View projection

## Architecture

```
blob (raw, read-only)
  → extract facts → tabular (fields: source + destination + level + state)
  → project per page schema → book view (the pages the owner sees)
        ↑ graph (entities + relations) supplies subject context
```

- **blob/** — raw originals, verbatim, read-only. Never edit; processing writes elsewhere.
- **tabular/** — structured fields. EVERY field has `source` (which blob/creator-stated) and `destination` (which page/step consumes it). No field without a destination.
- **graph/** — subjects (person/period/event/plan/topic) and relations (belongs/responds/occurs/involves), derived from blob or creator-stated.
- **book view** — the page schema (`PAGES-SCHEMA.md`) is a **projection** of tabular, NOT a new data source.

## The Book View is a projection (View), not data

The book's page schema is a **view**: it selects and shapes tabular fields for rendering. It never holds raw data and never invents fields.

- A page field must map to a tabular field by id (`destination` on the tabular side).
- If a page needs a field that has no tabular row, that is a **gap** — record it for interview; do not invent it in the view.
- Copy (text) is a rendering of the view's fields, produced only through `book-writing` skill (data → method → review → case). Copy is never stored as raw.

## Projection discipline (blob → tabular → view)

1. **From blob to tabular**: extract only facts that exist in blob or were creator-stated. Tag source + destination. Never paraphrase a creator-stated value.
2. **From tabular to view**: select fields whose `destination` matches the page. Shape only (order, emphasis) — never add content.
3. **Graph supplies subject context**: entities and relations help decide which fields belong together (e.g. "three plans" is an event that contains plans, and tonight's actions respond to them). Graph does not add new facts.

## Rules

- Blob is read-only; md5 of a blob copy must match its source.
- Every tabular field has source + destination; a field without destination is not stored (or marked pending).
- The book view never invents a field; a missing field is a recorded gap for interview.
- Copy is produced only via book-writing; a sentence must trace to a tabular field.
- Invented content (no source) is removed and logged in `removed-invented`.

## Workflow

```
New raw material arrives
  → archive verbatim into blob (md5-checked)
  → extract facts into tabular (source + destination + level + state)
  → build/update graph entities & relations from those facts
  → page schema (view) selects fields by destination
  → copy rendered via book-writing, tracing to fields
  → preview shows the view; consistency skill guards display↔data
```

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Page shows text with no field | View invented it | Remove; record gap |
| Field has no destination | Tabular entry incomplete | Add destination or drop |
| Blob edited | Raw mutated | Restore from source; forbid edits |
| View ≠ tabular | Projection drift | Re-run projection; consistency skill |
| Copy can't trace to field | book-writing violated | Rewrite via book-writing |
