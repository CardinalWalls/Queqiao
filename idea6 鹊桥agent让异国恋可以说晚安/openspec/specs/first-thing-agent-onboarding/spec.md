我是鹊桥主规格里的「没有私人 Agent 也能得到第一个 Thing Agent」。要实现注册、onboarding、第一次对话，或按 GS-01 做人审时读我。要改故事正文、查全部 BL、或做 Heartbeat / B 认领时，去读 `openspec/baseline/queqiao-mvp-baseline-review/`，别在我这儿重写它们。

# first-thing-agent-onboarding Specification

## Purpose

Binds this change to baseline GS-01 and the M0 onboarding conclusions. The frozen packet lives in `golden-scenarios/GS-01.md`; this spec does not own or rewrite that story. Artifact recording named in the GS-01 user-sees list is not an M0 acceptance prerequisite in this construction change.

## Requirements

### Requirement: Entry does not require a Personal Agent or harness setup

The system MUST satisfy baseline BL-001, BL-011, BL-012, BL-101, and BL-104 as written in the coverage matrix. The user journey MUST be the frozen GS-01 packet. The product surface MUST be the Queqiao page at `http://127.0.0.1:8787/`.

#### Scenario: Empty-handed person reaches onboarding
- **WHEN** a person matching GS-01 GIVEN (no account, no Hermes, no Personal Agent, no Relation) opens `http://127.0.0.1:8787/`
- **THEN** they MUST see a Queqiao onboarding page, not a JSON health document and not DeepSeek Harness UI
- **AND** GS-01 MUST NOT clauses about Hermes, self-configuring an agent, and stock DeepSeek Harness UI MUST hold

### Requirement: Onboarding creates a claimed self and an unclaimed partner slot

The system MUST satisfy baseline BL-002, BL-003, BL-004, BL-005, BL-006, BL-038, BL-039, and BL-040. It MUST NOT create a fabricated claimed participant or live agent for the unclaimed partner.

#### Scenario: GS-01 records after A finishes onboarding
- **WHEN** person A submits the frozen Shanghai/Rome onboarding fields once
- **THEN** the GS-01 system-leaves list MUST exist: User A, Relation, Participant A claimed, Package A, Slot B invited unclaimed, DSH Session A
- **AND** Participant B count MUST be zero
- **AND** live agent B and DSH session B MUST NOT exist
- **AND** GS-01 MUST NOT clauses about fabricating Participant B and Live Agent B MUST hold

#### Scenario: Home shows relation identity without jargon
- **WHEN** A reaches home after GS-01 onboarding
- **THEN** A MUST see that their relation identity exists and that the partner is waiting to join
- **AND** the product MUST NOT make A operate participant, package, or session jargon
- **AND** the product MUST NOT expose a DeepSeek Harness session id

### Requirement: The claimed person can talk to their Thing Agent immediately

The system MUST satisfy the GS-01 clause that A's Thing Agent can interact immediately. The first agent reply after onboarding MUST come from a real DeepSeek Harness turn, not a static string.

#### Scenario: First conversation cites onboarding
- **WHEN** A completes onboarding with the frozen current state, recent event, and intent
- **THEN** a real agent reply MUST appear on the Queqiao home surface
- **AND** the reply MUST be able to refer to those frozen fields
- **AND** a DeepSeek Harness session for A MUST exist
- **AND** the experience MUST NOT tell A that B is currently talking with them

#### Scenario: Domain commit survives a failed first agent turn
- **WHEN** onboarding Domain writes succeed and the first agent turn then fails
- **THEN** A MUST still exist as a claimed participant with Package A and an unclaimed partner slot
- **AND** the product MUST let A retry the agent without repeating onboarding
- **AND** the product MUST NOT invent a fake assistant message to cover the failure

### Requirement: Refresh keeps Domain identity without creating a new person

Refreshing the browser MUST reload current Domain state. It MUST NOT rerun onboarding and MUST NOT create a second User, Relation, or Participant A.

#### Scenario: Refresh after onboarding
- **WHEN** A has completed onboarding and refreshes `/home`
- **THEN** the same A identity, city, timezone, current state, and waiting-partner badge MUST remain
- **AND** the browser MUST NOT be sent through onboarding again
