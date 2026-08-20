我是「晚安 Heartbeat 在人不在线时仍继续、并能因新事件改未来动作」的行为规格。要实现或验证跨小时关系任务时读我。还没写下任务存在哪、谁推进它，或把「杀进程」当成这条需求本身时，别读我。

## Purpose

Keeps a night heartbeat alive as a Queqiao relationship task across hours when people are not simultaneously online, and lets later facts cancel future actions that no longer apply.

## ADDED Requirements

### Requirement: Heartbeat continues when humans and UI are offline

A heartbeat that has been approved MUST continue to exist as a Queqiao domain task after the approving person leaves the client. The task MUST NOT live primarily in a browser, and MUST NOT treat a DeepSeek Harness session as its authority. User or UI absence MUST NOT mean the task is gone.

#### Scenario: A sleeps, task remains
- **WHEN** A has approved a night heartbeat and then closes the web client
- **THEN** the heartbeat task MUST still be present in the Queqiao task store
- **AND** later due actions MUST still be eligible for evaluation without A reopening the client

### Requirement: A later conflicting event revises the plan and voids stale actions

When a new relation event conflicts with a future heartbeat action, the system MUST create a new task revision and MUST mark actions based on the old revision as stale. At the old action's scheduled time, the system MUST NOT deliver that stale action.

#### Scenario: Overtime invalidates midnight message
- **WHEN** heartbeat revision 4 has a 00:00 action "sleep early" based on that revision
- **AND** at 23:40 B reports working until 01:00
- **THEN** the task MUST move to a newer revision
- **AND** the 00:00 action MUST become stale
- **AND** at 00:00 the system MUST NOT send that stale action

### Requirement: Reasoning runtime is a decision step, not the task store

When a heartbeat transition needs a semantic decision, the system MAY call a participant agent once for that step. The resulting decision MUST be written back as a new task revision and as heartbeat actions in the Queqiao store. The agent session log MAY record the reasoning. It MUST NOT become the source of truth for whether the task exists or which revision is current.

#### Scenario: Decision is stored on the task
- **WHEN** the worker needs a semantic judgment after a conflicting event
- **AND** a participant agent returns a decision
- **THEN** the Queqiao task store MUST record a new revision reflecting that decision
- **AND** later recovery MUST read that store, not the agent session, to know the current plan

### Requirement: Product continuity is not the same as process crash recovery

The requirement that a heartbeat continues while people are offline MUST be verified against the task store and worker progressing time and events. Recovery after an abnormal worker exit MAY be added as a separate quality check. Killing a browser MUST NOT be treated as proof of task durability. Killing the reasoning runtime MUST NOT be treated as proof of domain-task durability. Killing the heartbeat worker MUST NOT be treated as proof that the product continues while a person is merely offline.

#### Scenario: Browser close is not worker crash
- **WHEN** the web client is closed while a heartbeat is waiting
- **THEN** that observation MAY support product continuity
- **AND** it MUST NOT be recorded as proof that the worker survives a crash

#### Scenario: Worker crash is a later quality check
- **WHEN** the heartbeat worker exits abnormally
- **THEN** after restart the current task revision and stale actions MUST be restored from the Queqiao store
- **AND** this check MUST be labeled runtime durability, not the definition of product continuity
