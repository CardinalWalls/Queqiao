我是 M0 施工切片：落实总基线里「这个人当前是谁写在 Package 里」那几条。要实现 Package 读写与注入时读我。要改 BL 编号、或判断 Session 在 M5 算不算档案权威时，去读 coverage-matrix 和 GS-08，别在我这儿重写它们。

## Purpose

Binds this change to baseline participant-package conclusions for the M0 slice. Package authority is defined in the coverage matrix, not here. SQLite for packages is not part of the walking skeleton; it is added on the same `queqiao` process after the Entry Gate.

## ADDED Requirements

### Requirement: Queqiao owns the participant package

The system MUST satisfy baseline BL-003, BL-020, BL-038, BL-041, and BL-046. The DeepSeek Harness session MUST NOT be treated as the authoritative source of Package A in this change.

#### Scenario: Claimed A has package A
- **WHEN** A completes GS-01 onboarding and becomes a claimed participant
- **THEN** Participant Package A MUST exist in the Queqiao domain
- **AND** Package A MUST include the GS-01 onboarding city, timezone, current state, and recent event
- **AND** no claimed package MUST exist for unclaimed slot B (BL-004, BL-008 is NOT IN M0)

#### Scenario: Session is not the package
- **WHEN** a DeepSeek Harness session exists for claimed participant A
- **THEN** Queqiao MUST still store Package A outside that session
- **AND** deleting or replacing the session MUST NOT be the only remaining copy of A's current state

### Requirement: Package is injected before the agent is published

The system MUST satisfy baseline BL-026, BL-016, BL-017, BL-018, and BL-019. Injection MUST happen before publication. This is also the product-side obligation of SP-02; the spike evidence is defined in `feasibility-preconditions.md`.

#### Scenario: A's agent is published with A's package
- **WHEN** the system creates the first live agent for claimed participant A
- **THEN** Package A MUST already be available in A's scoped runtime at publication
- **AND** A's agent MUST be able to use A's onboarding state without reading a package for B
- **AND** unclaimed B MUST NOT receive a package injection

#### Scenario: Canary package stays on the owning agent
- **WHEN** SP-02's two claimed canary packages and two agents exist
- **THEN** SP-02 PASS (A reads only A; B reads only B) MUST hold
- **AND** that spike MUST NOT be satisfied by minting Agent B inside the GS-01 product path
