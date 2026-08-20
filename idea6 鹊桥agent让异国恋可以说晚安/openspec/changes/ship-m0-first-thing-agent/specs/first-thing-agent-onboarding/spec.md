我是 M0 施工切片：落实总基线里「没有私人 Agent 也能得到第一个 Thing Agent」那几条。要实现注册、onboarding、第一次对话，或按 GS-01 做现场验收时读我。要改故事正文、查全部 BL、或做 Heartbeat / B 认领时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别在我这儿重写它们。

## Purpose

Binds this change to baseline GS-01 and the M0 onboarding conclusions. The frozen packet lives in `golden-scenarios/GS-01.md`; this spec does not own or rewrite that story. These scenarios are layer 4. They run against the walking-skeleton listener in `design.md` after product routes exist. `/health` passing is not GS-01.

## ADDED Requirements

### Requirement: Entry does not require a Personal Agent or harness setup

The system MUST satisfy baseline BL-001, BL-011, BL-012, BL-101, and BL-104 as written in the coverage matrix. The user journey MUST be the frozen GS-01 packet. The product surface MUST be the Queqiao web app.

#### Scenario: Empty-handed person reaches onboarding
- **WHEN** a person matching GS-01 GIVEN (no account, no Hermes, no Personal Agent, no Relation) opens the article entry in GS-01
- **THEN** GS-01 THEN that they can register and complete onboarding on Queqiao web MUST hold
- **AND** GS-01 MUST NOT clauses about Hermes, self-configuring an agent, and stock DeepSeek Harness UI MUST hold

### Requirement: Onboarding creates a claimed self and an unclaimed partner slot

The system MUST satisfy baseline BL-002, BL-003, BL-004, BL-005, BL-006, BL-038, BL-039, and BL-040. It MUST NOT create a fabricated claimed participant or live agent for the unclaimed partner.

#### Scenario: GS-01 records after A finishes onboarding
- **WHEN** person A completes the GS-01 WHEN (register, onboard with the frozen Shanghai/Rome fields, enter the letter surface)
- **THEN** the GS-01 system-leaves list MUST exist: User A, Relation, Participant A claimed, Package A, Slot B invited unclaimed, DSH Session A
- **AND** GS-01 MUST NOT clauses about fabricating Participant B and Live Agent B MUST hold

#### Scenario: User can see they already have a relation identity
- **WHEN** A reaches the letter-writing surface after GS-01 onboarding
- **THEN** the GS-01 user-sees list MUST hold as written in `golden-scenarios/GS-01.md`
- **AND** the product MUST NOT make A operate participant, package, or session jargon

### Requirement: The claimed person can talk to their Thing Agent immediately

The system MUST satisfy the GS-01 clause that A's Thing Agent can interact immediately, using Package A from baseline BL-020 / BL-046.

#### Scenario: First conversation cites onboarding
- **WHEN** A, after GS-01 onboarding, sends a message to their Thing Agent
- **THEN** the Agent MUST respond in the Queqiao web app
- **AND** the response MUST be able to refer to A's frozen current_state and recent_event
- **AND** a DSH session for A MUST exist
- **AND** the experience MUST NOT tell A that B is currently talking with them
