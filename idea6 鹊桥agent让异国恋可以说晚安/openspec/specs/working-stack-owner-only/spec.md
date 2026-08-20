我是鹊桥主规格里的「工作区默认只对自己的 runtime 可见」。要实现把一句话记进自己的工作区、或验收人审卡片第 4 步时读我。要做 Artifact 投递、Heartbeat、或把工作区公开给对方时，别拿我当那张工单。

# working-stack-owner-only Specification

## Purpose

Makes WorkingStack a Queqiao Domain object that an owner agent can mutate through a real tool call. Default visibility is owner-runtime-only. Partner visibility is out of M0.

## Requirements

### Requirement: Owner agent can persist a private working-stack item

When the claimed owner asks the agent to remember something in their own workspace and not show it to the partner, the system MUST persist that item in Queqiao Domain storage. Chat text alone MUST NOT count as persistence.

#### Scenario: Agent tool write is visible after refresh
- **WHEN** A, after GS-01 onboarding, asks the agent to remember a private sentence in A's own workspace
- **THEN** a WorkingStack item MUST exist in Queqiao storage for A
- **AND** the home surface MUST show the owner-visible count or list change
- **AND** a browser refresh MUST still show that item
- **AND** the item visibility MUST remain owner-private / not shared

#### Scenario: Direct repository writes are not agent evidence
- **WHEN** a test inserts a WorkingStack row without a DeepSeek Harness tool call
- **THEN** that insertion MUST NOT be recorded as proof that the agent changed product state

### Requirement: Unclaimed partner cannot see owner-only items

An `OWNER_RUNTIME_ONLY` item MUST NOT be returned on any API or agent path to the partner context. Unclaimed slot B has no participant and no agent, so B MUST NOT receive a working-stack projection.

#### Scenario: Bootstrap does not leak stack to partner
- **WHEN** only A is claimed and B remains `INVITED_UNCLAIMED`
- **THEN** A's owner-only WorkingStack MUST appear only in A's authenticated product views
- **AND** the invite page MUST NOT list A's owner-only items

#### Scenario: Cross-owner canary isolation
- **WHEN** architecture fixtures create two claimed participants with distinct canaries and each writes a working-stack item
- **THEN** each stored item MUST belong only to its owner
- **AND** the other agent's model-visible request, output, and tool result MUST contain zero of the owner's canary
