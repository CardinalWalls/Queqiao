---
name: book-writing
description: The single authority for producing book text for Idea 7's pages. No sentence may be written without (1) a data field it derives from, (2) a method that produced it, (3) passing review criteria, and (4) being traceable to a case. This skill owns the data → method → review → case loop. Use it for every page's copy; never write copy by intuition.
---

# Book Writing — Data → Method → Review → Case

## Why this skill exists

The owner rejected prior copy because it had no backing: sentences like "we have no witnesses" or "preparing for Spain" were invented or mis-leveled. **No sentence may exist without a data field, a method, a review, and a case.** This skill is the single place that owns that loop. Without it, no copy is written.

## 1 · Data (every sentence must derive from a field)

The book is a view of the relationship data. Every sentence must be traceable to a field in the model (`RELATIONSHIP-MODEL.md` / `SAMPLE-DATA.md` / `book-preview.json`).

**Level discipline (mis-leveling is the most rejected error):**

| Level | What it is | Example fields | May appear on |
|---|---|---|---|
| status | our present state | `we.relationship.status` | P3 tonight (state) |
| plan | something we are working toward | `challenges[]` | P2 we (as plan, labeled plan) |
| event | something that happened | `events[]` / `timeline` | P2/P4 |
| fact | stable objective info | `people[].city/timezone`, `relationship.years` | P2 |
| time | a specific moment | `tonight.when` | P3 (only as time, never as subject) |

Rules:
- A **plan** is never presented as **status**. "Preparing for Spain" is a plan, not a present state — if the owner never said it is their state, it must be labeled as a plan or removed.
- **Time/timezone** is a minor detail (level 4), never the subject of a page.
- A sentence must cite the field(s) it derives from. If no field exists, the sentence is not written; the gap is recorded for interview.

## 2 · Method (how copy is produced)

1. Pick one page target and its fields.
2. Extract the leaf values needed (scalars only).
3. Draft copy in the page's voice from those values only.
4. Run the Review criteria (section 3).
5. If it fails, revise method or ask for the missing data — never invent.

## 3 · Review criteria (gate every sentence)

A sentence passes only if ALL hold:

- **R1 Traceable**: it derives from a cited field (or is explicitly project-level copy on cover).
- **R2 Correct level**: plan ≠ status; time is minor; no invented emphasis.
- **R3 Honest**: no claim the owner never made; no praise or conclusion ("we love each other so much").
- **R4 Show don't tell**: emotion is carried by the presentation, not stated.
- **R5 Restrained**: not stacked; not redundant across pages (e.g. "second year of long distance" appearing on two pages is a failure).
- **R6 No invented voice**: every sentence is attributable to a person's stated words or a field.

Failed sentences are logged with the criterion they failed, not silently rewritten.

## 4 · Case accumulation

- `idea7-data/cases/book-writing/` — every accepted and rejected sentence, with: the field(s) it derived from, the method, the review result (which criteria passed/failed), and the owner feedback.
- Rejected cases are the training data for the method: a recurring rejection (e.g. "plan presented as status") upgrades the rules above.
- Owner corrections are recorded as cases, never just fixed inline.

## 5 · Page targets (owned by the owner, not invented here)

Each page has ONE target. Current page targets are NOT final — the owner must confirm each:

- P1 cover — hold the book: what project this is, the long-distance-relationship problem, why "goodnight". (Project-level copy; not interview data.)
- P2 we — make us concrete: aliases, objective status, relationship sketch. All person-specific content lives here.
- P3 tonight — open interaction: present our CURRENT STATUS (all states, not one night) and invite her response.

These targets must be confirmed/repaired by the owner before copy is written.

> 2026-08-23 机制升级：每页交付 = **Page Brief**（Markdown，元素表带 层级/类型/文本/展示注释，页头含 页目标/读者意义/页面类型/主视觉/内容预算/状态）——标准见 `idea7 书客松/evidence/book-model-pages.md` §五，模板 `idea7-data/pages/00-页脚本模板.md`，校验 `idea7-data/pages/validate-page-brief.py`。任何页不得以裸文字交付。
> 分工：**项目层文案**（书名/副标题/处境 hook/玩法/介绍/教程/扉页归属）归 `book-copy` skill；本 skill 只管访谈素材文案。文案不能凭空来，两者必居其一。

## 6 · Workflow

```
Owner sets/confirms a page target
  → identify the fields that serve it (data)
  → draft copy from fields only (method)
  → run review criteria (review)
  → log accepted/rejected as a case (case)
  → ★ reader review (reader-sim, independent persona pass) — not shown to the owner until it passes
  → only then does it reach the preview / the owner
```

**呈交审核制度（2026-08-23 强制）**：任何页面/文案在呈交负责人前必须过独立读者审阅（reader-sim）；未审阅 = 不得呈交；不得在未审阅情况下向负责人呈交新增句子。详见 `idea7-data/cases/book-copy/review-gate-2026-08-23.md`。

If the data for a page target is missing, that is a recorded gap for interview — not a license to write around it.
