我是架构验证的准入规格：什么证据才算数。要写或审 A1/A2/A3/S1 这类验证、或想把旧 PASS 当架构结论时读我。只改文案、或路径已经点名且不声称证明架构时，别读我。

## Purpose

Forces every architecture check to name a candidate implementation and hit the real program, so a substitute process cannot be treated as proof.

## ADDED Requirements

### Requirement: Verification names requirement, hypothesis, and real system under test

Any check presented as architecture verification MUST record, before it runs: the domain requirement with no implementation smuggled in; a named candidate hypothesis H stating who owns which state and which process does what; and a system under test that is the executable entry of that H. The recorded question MUST be whether this H satisfies the requirement. If H is later rejected, the requirement MUST remain intact.

#### Scenario: Missing hypothesis blocks the run
- **WHEN** a planned check has a requirement and a stimulus but no named H
- **THEN** the check MUST NOT start
- **AND** it MUST NOT be recorded as pass or fail of the requirement

#### Scenario: Rejected hypothesis does not cancel the requirement
- **WHEN** a named H is shown not to satisfy its requirement
- **THEN** the requirement MUST still stand
- **AND** a different H MAY be proposed later against the same requirement

### Requirement: Input enters production path and evidence comes from production objects

A verification input MUST be describable as entering a production code path of the named system under test. A verification result MUST be describable as coming from a production object of that system. A Boolean `pass: true`, a scripted narrative, or output from a stand-in program that is not the named system under test MUST NOT count as architecture evidence.

#### Scenario: Stand-in store is not evidence
- **WHEN** a check writes JSON or JSONL from a test-only program that is not the named production store or runtime
- **THEN** that output MUST NOT be used to claim the hypothesis holds

#### Scenario: Kill-process without named task owner is not the continuity check
- **WHEN** a check kills a process without first stating which production store owns the long-running task
- **THEN** that check MUST NOT be recorded as proof that the relationship task continues across asynchronous time

### Requirement: Prior stand-in passes are invalid architecture evidence

Passes produced by substituting a Python plus JSON fixture runtime for the named DeepSeek Harness participant runtime or for the Queqiao heartbeat store MUST be treated as invalid architecture evidence. Those files MAY be kept for postmortem. They MUST NOT be cited as showing that two participant agents exist, or that heartbeat continues as a domain task.

#### Scenario: Old E1 pass is not cited
- **WHEN** a later document claims two participant principals are established
- **THEN** it MUST NOT treat `gate-architecture-v01-experiments` E1 pass as supporting evidence

#### Scenario: Old E2 pass is not cited
- **WHEN** a later document claims heartbeat survives the other person being offline
- **THEN** it MUST NOT treat `gate-architecture-v01-experiments` E2 pass as supporting evidence
