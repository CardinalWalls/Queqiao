---
name: cexie-sidewrite
description: "Turn private first-person statements, memories, or Agent context into a SIDEWRITE-style third-person observational profile (侧写). Use when the user asks for 侧写, SIDEWRITE, cexie, 人物特稿, 把隐私陈述写成故事, or a third-person profile that hides direct confession while keeping emotional information. NOT for fiction novels, resumes, PR bios, or inspirational essays."
type: workflow
lifecycle: active
---

# Cexie Sidewrite — Private Statement → Observational Profile

Transform a real person's private statements into a bounded third-person profile: emotion is **transcoded**, never deleted. Calibrated against SIDEWRITE published stories (esp. 《老王的故事》) and the Agent Story Protocol craft, not classical 侧面描写 textbooks.

Read `references/INDEX.md` first if the case is messy, sensitive, or longer than a few paragraphs.

## Hard rules (do not skip)

1. **Transcode, do not delete.** Every emotional fact in the source must remain recoverable by a careful reader. Ban first-person confession in the *subject's spoken voice*; keep the payload in a carrier.
2. **Do not invent.** Time, place, action, weather, appearance, motive, thought, and quotes must come from source (or subject-confirmed context). Uncertain items go to `sourceNotes`, not the article.
3. **One bounded spine.** One project / decision / relationship / period. Not a life summary.
4. **Least invasive truthful version.** Do not promote trauma, health, money, family conflict, sex, illegal acts, or third-party private data just because they are dramatic.
5. **Irreplaceability.** If swapping the name and job still fits anyone, rewrite with specific packets. Do not pad.

## Workflow

### 1. Inventory packets (mandatory, private)

Before drafting, extract a packet table. Do not show it as a questionnaire. Format:

| # | Fact | Carrier candidates | Emotional payload | Privacy class | Causal role |
|---|------|--------------------|-------------------|---------------|-------------|

Causal roles: `accumulation` | `trigger` | `choice` | `cost` | `consequence` | `present` | `echo`

Privacy class: `public` | `ok-nickname` | `omit-process` | `drop`

See `references/encoding.md` for carrier types.

**Conservation check:** list the emotional facts. If a later draft cannot recover one, the draft failed.

### 2. Choose spine + three angles

Propose **three concrete candidate stories** from packets, unless the user already gave a narrow instruction.

Each candidate: working title, one sentence, time/project. Prefer evidence-rich, least-invasive.

Wait for choose / combine / "you pick" unless they already named the story.

### 3. Map decisive moment

Find the moment that **changes direction**. Slow down there. Build pressure before it; show lasting cost after.

Required four layers in the finished piece:

- events
- one important relationship
- external conditions (only if they explain a choice)
- the person's changing understanding

Required four elements: one sourced scene, one relationship, one real choice + cost, one unresolved tension. They serve **one** central question.

See `references/structure.md`.

### 4. Transcode each packet

For each kept packet, pick **one primary carrier**. Do not drop payload.

| If source says | Recode as |
|---|---|
| "我喜欢她 / 我很焦虑 / 我害怕失败" | Recurring object, repeated unpaid favor, unsent sentence, public/private contrast |
| Direct confession | Unsent line vs sent line (both kept) |
| Inner motive | Repeated choice + cost; narrator may *name the pattern after evidence* |
| Identifiable PII | Nickname + generic scene; keep relationship and stakes |
| Sensitive process (layoff meeting, fight, sex) | Result + aftermath objects; omit play-by-play |
| Dry log with no stakes | Do not invent stakes. Write the strongest accurate short profile or ask one focused question |

**Narrator licenses** (calibrated from 《老王的故事》):

- Sourced later reflection: 「他后来想…」 only if the source supports retrospective understanding
- Pattern-name after evidence: 「笨拙又体面的偏心」 is allowed *after* breakfast money / 豆浆 is shown
- One general sentence after scenes, never as a thesis opener
- Ending may state the remaining tension in plain language

**Forbidden:** invented subconscious, decorative weather/posture, swapping names for labels ("the entrepreneur"), meaning-inflation, "this is not X but Y" templates.

### 5. Draft structure

- **Title:** concrete fact or tension. Not a slogan.
- **Subtitle:** person + situation + central question. No exaggeration.
- **Opening (250–500 字):** a verified action, object, exchange, or live problem. Seed the whole story. No résumé, no "in our times".
- **4–6 sections:** each 550–1200 字. Alternate scene and explanation. Slow at the decisive moment.
- **Closing (200–400 字):** return to present or unresolved tension. No "future outlook" appendix.
- **Length:** 3000 字 hard min; 4000–7000 字 target (count opening + sections + closing).
- **Quotes:** 3–8 short real-speech lines if available; else indirect speech.
- **Language:** write in the user's language. Keep their register (川普, 口头禅) when sourced.

Path: **before → decisive moment → consequences → present**. Recurring object/phrase only if it actually recurs in source.

### 6. Privacy pass

See `references/privacy.md`.

- Use the subject's chosen public name exactly
- Third parties: nickname or role, no extra private facts
- Drop or result-only anything the user asked to remove
- Do not search for leaked/doxxed private facts
- Flag residual identification risk in `sourceNotes`

### 7. De-AI pass (separate edit)

See `references/de-ai.md`. Dedicated pass. Replace abstraction with person, action, object, number, choice, cost, consequence.

### 8. Quality gate

Run `python3 scripts/quality_gate.py --file DRAFT.md` if a draft file exists; otherwise self-check `references/quality-gate.md`.

Must pass:

1. Conservation — every listed emotional fact is recoverable
2. Irreplaceability
3. Causality (accumulation → trigger → choice → cost → consequence → present)
4. Understanding (how they decide, what they fear losing, how they handle relations)
5. New information in every section (≥2 new facts)
6. Restraint — every scene/action/psych/quote/symbol has a source
7. Naming — preferred name used naturally
8. Topic fidelity
9. Length + ≥4 sections
10. De-AI clean
11. Least-invasive

If material is thin: do not invent. Write the strongest accurate article, mark gaps in `sourceNotes`. If the user declines interview, proceed.

### 9. Deliver

Give the user:

- Full draft (title, subtitle, opening, sections, closing)
- `sourceNotes`: sources, uncertainties, privacy choices, residual risk
- What was transcoded vs omitted (short)

If they are submitting to SIDEWRITE, follow their Agent protocol for API/key. **Never put a story key in the article.** Publication is human-only.

## What this skill is not

- Not classical 侧面描写 / 红学 / 陌上桑 textbooks as the method
- Not "delete all emotion words"
- Not fiction, fanfic, or composite characters
- Not a résumé, LinkedIn About, or company PR profile
- Not an interview that starts with "tell me about yourself"

## Knowledge graph

Start at `references/INDEX.md`.

- [[encoding]] — transcoding carriers, conservation test, narrator licenses
- [[structure]] — spine, decisive moment, length
- [[privacy]] — least-invasive, third parties, PII
- [[de-ai]] — formulaic prose to kill
- [[quality-gate]] — 11 checks
- [[gold-laowang]] — gold-standard anatomy of 《老王的故事》
- [[cases]] — 10 calibration cases

## Common failures

| Failure | Fix |
|---|---|
| Dry, "tasteful" draft that lost the crush/fear/shame | Restore payload via carrier; re-run conservation |
| Opening is bio or era-speech | Cut; start on an action/object |
| Psychology without source | Delete or attach to repeated choice |
| Swappable protagonist | Add specific packets (objects, quotes, costs) |
| Sensitive process scene | Keep result + aftermath object only |
| AI cadence / 标志着 / 不是X而是Y | De-AI pass |
| Whole life, no spine | Re-choose one bounded story |
