我是 M0 施工切片：落实总基线里共享 Host、第一次 create、adapter port，以及 SP-01 / SP-02。要实现这些调用或跑这两个 spike 时读我。要改可行性全账本、或做 Heartbeat / resume / 次日恢复时，去读 `feasibility-preconditions.md` 和 coverage-matrix，别在我这儿重写它们。

## Purpose

Binds this change to baseline DSH runtime conclusions for M0 and to spikes SP-01 and SP-02. The spike PASS criteria live in the baseline ledger. The host under test is the same `dsh --profile queqiao` process that already answers `/probe/seam` with real `ctx.agents`. `bindOnClaim(hostCtx, participant)` is the only `create` site; it has not been implemented yet.

## ADDED Requirements

### Requirement: First-version agents share one host and stay behind a port

The system MUST satisfy baseline BL-014, BL-015, BL-035, BL-036, and BL-037. Queqiao MUST talk to the host through the participant-agent adapter port. The relation domain MUST NOT depend on DeepSeek Harness types.

#### Scenario: Relation records exist without harness types
- **WHEN** GS-01 onboarding persists a relation, a claimed participant, and an invited slot
- **THEN** those records MUST be stored by Queqiao
- **AND** the relation domain MUST remain usable without importing DeepSeek Harness types

#### Scenario: Adapter is the only harness talker
- **WHEN** a claimed participant needs a live agent
- **THEN** Queqiao MUST obtain that live agent through the participant-agent adapter port
- **AND** relation domain code MUST NOT call harness create or resume APIs directly

### Requirement: A new claimed participant is created, not resumed

The system MUST satisfy baseline BL-021, BL-024, and the M0 slice of BL-027. Resume (BL-025, SP-03) remains NOT IN M0.

#### Scenario: A's first run uses create
- **WHEN** A becomes claimed and the product needs A's Thing Agent for the first time
- **THEN** the system MUST create a new DeepSeek Harness agent and session for A
- **AND** the session identity MUST NOT be used as A's participant identity

#### Scenario: Unclaimed B is not created
- **WHEN** only the GS-01 product path has run and B remains invited unclaimed
- **THEN** the system MUST NOT create a live agent for B
- **AND** the system MUST NOT resume a session for B

### Requirement: Peer agents on one host keep separate sessions

The system MUST satisfy SP-01 as written in `feasibility-preconditions.md`, which is the M0 spike slice of BL-014, BL-029, BL-030, and BL-031. GS-03 product path remains NOT IN M0.

#### Scenario: Dual top-level agents on one host
- **WHEN** SP-01's shared host is asked to create two claimed participant fixtures as live agents
- **THEN** SP-01 PASS MUST hold: both exist, distinct sessions, own scoped services, B's owner is not A

#### Scenario: GS-01 path still does not mint B
- **WHEN** only the GS-01 product path has run and B is still invited unclaimed
- **THEN** SP-01 MUST NOT be marked passing by fabricating Agent B inside that product path
- **AND** the product path MUST still leave B without a live agent
