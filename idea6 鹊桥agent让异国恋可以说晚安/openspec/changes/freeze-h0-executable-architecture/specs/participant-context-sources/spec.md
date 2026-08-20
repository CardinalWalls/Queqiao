我是「没有私人 Agent 也能用、有私人 Agent 也不改关系核心」的行为规格。要接 Runtime Projection 或私人 Agent 桥时读我。本 change 只冻这条假设，不写测试脚本；要跑 A3 实验时先补 H 再另开验证，别把我当成已经测过。

## Purpose

Lets a relation run from Queqiao runtime projections alone, and lets an optional personal agent contribute without rewriting the relation core.

## ADDED Requirements

### Requirement: Relation core runs without a personal agent

A claimed participant MUST be able to complete a first night heartbeat using only Queqiao-owned runtime projection as context. Absence of a personal agent MUST NOT block relation tasks, semantic events, or heartbeat progression.

#### Scenario: First night with runtime projection only
- **WHEN** both participants are claimed and neither has a personal agent connected
- **THEN** the system MUST still accept onboarding context into each runtime projection
- **AND** MUST still run a night heartbeat to a settled or waiting state

### Requirement: Personal agent is an optional second source

When a personal agent is connected, the system MUST read shareable projection through a personal-agent bridge. Personal secrets MUST NOT enter Queqiao. Connecting or disconnecting the bridge MUST NOT require changing relation-core types or heartbeat storage.

#### Scenario: Bridge on does not fork the core
- **WHEN** participant A connects a personal agent and participant B does not
- **THEN** both MUST still share the same relation event store and heartbeat task store
- **AND** A's private secret material MUST NOT be stored as Queqiao relation fact

### Requirement: Architecture verification of this capability waits for a named hypothesis

A test script for this capability MUST NOT be written until a candidate implementation H names the context port, the runtime projection adapter, and the personal-agent bridge as concrete code paths. Until then, the requirement stands and the hypothesis in the H0 design MAY be used as that H.

#### Scenario: No script before H
- **WHEN** someone proposes an A3 test script without naming those three code paths
- **THEN** the script MUST NOT be added as architecture verification
