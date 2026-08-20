我是鹊桥主规格里的「认领后的 Agent 怎么在 DeepSeek Harness 里活」。要实现共享 Host、唯一 create、dispose、resume，或跑 SP-01 / SP-02 时读我。要改可行性全账本、或把次日回放产品故事提前进来时，去读 `openspec/baseline/queqiao-mvp-baseline-review/feasibility-preconditions.md`，别在我这儿重写它们。

# dsh-participant-runtime Specification

## Purpose

Binds this change to baseline DSH runtime conclusions for M0. Live agents are on-demand inside the one `queqiao` host. Process-restart resume is in this construction; the later next-day recovery product story remains outside M0.

## Requirements

### Requirement: First-version agents share one host and stay behind a port

The system MUST satisfy baseline BL-014, BL-015, BL-035, BL-036, and BL-037. Queqiao MUST talk to the host through a participant-agent port. The relation domain MUST NOT depend on DeepSeek Harness types.

#### Scenario: Relation records exist without harness types
- **WHEN** GS-01 onboarding persists a relation, a claimed participant, and an invited slot
- **THEN** those records MUST be stored by Queqiao
- **AND** the relation domain MUST remain usable without importing DeepSeek Harness types

#### Scenario: Adapter is the only harness talker
- **WHEN** a claimed participant needs a live agent
- **THEN** Queqiao MUST obtain that live agent through the participant-agent port
- **AND** relation domain code MUST NOT call harness create or resume APIs directly

### Requirement: The first claimed agent is created once, then resumed

The system MUST satisfy baseline BL-021, BL-024, and the M0 slice of BL-027. The first durable marker for A MUST be written before `ctx.agents.create`. Later turns on the same participant MUST resume that same session id. The system MUST NOT silently create a second session because resume was inconvenient.

#### Scenario: A's first run uses create
- **WHEN** A becomes claimed and the product needs A's Thing Agent for the first time
- **THEN** the system MUST create a new top-level DeepSeek Harness agent and session for A
- **AND** the session identity MUST NOT equal A's participant identity
- **AND** create MUST be reachable from only one product path

#### Scenario: Later turn resumes the same session
- **WHEN** A's first turn has completed and been disposed, then A sends another message
- **THEN** the system MUST resume the same DeepSeek Harness session id
- **AND** it MUST NOT allocate a second binding for A

#### Scenario: Unclaimed B is not created
- **WHEN** only the GS-01 product path has run and B remains invited unclaimed
- **THEN** the system MUST NOT create a live agent for B
- **AND** the system MUST NOT resume a session for B

### Requirement: One HTTP agent turn has no leftover live handle

Each successful product agent request MUST create or resume one live handle, wait until the turn is idle, copy the visible reply, dispose the handle, and only then return HTTP success. Requests MUST NOT leave an idle live agent in memory as the source of truth.

#### Scenario: Success returns only after dispose
- **WHEN** A sends a product agent message that completes
- **THEN** the HTTP success MUST occur after the live handle has been disposed
- **AND** Domain state MUST remain in Queqiao storage, not in that live handle

#### Scenario: Missing session fails closed
- **WHEN** A already has a durable session marker and resume cannot load that session
- **THEN** the system MUST return an explicit recovery failure
- **AND** it MUST NOT create a new session and tell A that continuity still exists

### Requirement: Peer agents on one host keep separate sessions

The system MUST satisfy SP-01 as written in `feasibility-preconditions.md`. GS-03 product path remains NOT IN M0.

#### Scenario: Dual top-level agents on one host
- **WHEN** SP-01's shared host is asked to create two claimed participant fixtures as live agents
- **THEN** SP-01 PASS MUST hold: both exist, distinct sessions, own scoped services, B's owner is not A

#### Scenario: GS-01 path still does not mint B
- **WHEN** only the GS-01 product path has run and B is still invited unclaimed
- **THEN** SP-01 MUST NOT be marked passing by fabricating Agent B inside that product path
- **AND** the product path MUST still leave B without a live agent

### Requirement: Visible tools are only the Queqiao allowlist

A participant agent MUST see exactly the four M0 Queqiao tools. Generic harness tools such as bash, filesystem, web, and subagent MUST NOT be visible to that agent.

#### Scenario: Request header tools are exact
- **WHEN** A's agent is about to call the model for an M0 turn
- **THEN** the model-visible tool inventory MUST be exactly `working_stack.create`, `working_stack.list`, `participant.update_state`, and `invite.create`
- **AND** bash, filesystem, web, and subagent tools MUST NOT appear
