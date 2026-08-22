---
name: book-preview-consistency
description: Enforce that the book preview (front-end rendering) is always backed by real data: every displayed block must trace to a data source, edits to data must flow to the preview consistently, and no rendered value may exist without backing data. Use when modifying the book preview, its data, or the relationship model it renders.
---

# Book Preview Consistency

The book preview renders the relationship data. **The preview is a view of the data, never a source of truth.** This skill defines the invariant that keeps the rendered book and its backing data consistent, so the owner can correct the book itself without the display drifting from the model.

## The Core Invariant

> **Every block rendered in the book preview must be backed by a value in the data; every data change must produce the corresponding preview change. Nothing displayed may exist without data behind it.**

Concretely, the renderer must:

- read from the single data source (`idea7-data/book-preview.json`), not from hard-coded strings;
- render only fields that exist in that source;
- re-render from the data after every correction, never from a stale snapshot;
- fail visibly (show the missing key) rather than silently rendering nothing or a placeholder that looks real.

## Data Source (single source of truth)

- `idea7-data/book-preview.json` — the JSON the preview renders. This is a **projection** of the model; it is generated from the relationship data and must stay in sync with it.
- The preview's Job is to be a faithful view; the model (`SAMPLE-DATA.md` / `RELATIONSHIP-MODEL.md`) is upstream truth.
- When the owner corrects the book in chat, the correction must be applied to the backing data FIRST, then the preview re-renders from that data.

## The Book Preview Web Page

The book renders as a standalone web page at `preview/index.html`, served on `http://127.0.0.1:8111/preview/` (background job). It reads `idea7-data/book-preview.json` via fetch and renders one screen per page (cover → title page → foreword → now → timeline → topics → tonight → alignment). Every edit to the JSON shows on refresh; never edit the HTML to fake a display.

Page-by-page design authority: `idea7 书客松/PAGES-DESIGN.md`.

## Alignment Report (required every time)

After any change to the preview, its data, or the model, the agent MUST report the alignment state: **design document ↔ rendered UI ↔ schema field ↔ data**, per page (PAGES-DESIGN.md P1–P7). The web page shows this in its alignment table. The agent's chat report states, for each page: `ok` (rendered from data), `todo` (missing data, e.g. topics/interpretations), or `missing` (rendered value has no backing data — a violation).

## Consistency Checks (run after every data change)

1. **Field coverage**: every `{{field}}` referenced by the renderer exists in `book-preview.json`. Missing → add the data or remove the rendering; never render a bare key.
2. **Traceability**: every displayed string (alias, city, timezone, status, period label, unit theme, tonight question) can be traced to a value in the JSON. No hard-coded display text.
3. **Round-trip**: a correction entered by the owner must be visible in `book-preview.json` (or in the corrections log) after the change; the rendered preview must show the corrected value on reload.
4. **No orphan UI**: no section, card, or block is rendered without a corresponding data element. Empty collections render an explicit "empty/missing" state, not fake content.
5. **Privacy consistency**: a value whose privacy is `redact` or `undecided` must not be shown as if open. The preview respects the privacy tiers in the data.

## Workflow

```
Owner corrects the book in chat ("这个今晚应该改成…")
  → 1. Locate the backing field in book-preview.json (and upstream model if needed)
  → 2. Update the data (and the corrections log idea7-data/corrections.json)
  → 3. Run the consistency checks above
  → 4. Re-render the preview from the updated JSON
  → 5. Confirm: what the owner sees now matches what they corrected
```

Never: update only the renderer to "fix" a display without touching the data. The data is truth; the renderer obeys it.

## Failure Modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Preview shows a value not in JSON | Hard-coded string in renderer | Move to data |
| Data changed but preview unchanged | Stale snapshot / no re-render | Re-read JSON, re-render |
| A block shows nothing real | Key missing from JSON | Add data or render explicit missing state |
| Correction lost after reload | Correction not written to JSON | Write correction to data, then render |
| Privacy leaked (redact shown open) | Renderer ignored privacy tier | Render per privacy tier |

## Scope

This skill governs the preview ↔ data consistency for Idea 7's book preview. It does not govern the interview collection (that is `interview-method`), the sidewriting evaluation loop (`SIDEWRITE-PLAN`), or the final Eazo build. It is the guard between the live preview and the model that backs it.
