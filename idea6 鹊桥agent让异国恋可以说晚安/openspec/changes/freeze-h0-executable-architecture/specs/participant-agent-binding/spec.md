我是「两个人各自有 Agent、互不冒充」的行为规格。要实现认领、建 Agent、或把一件关系事件分别推进两边时读我。还没冻结「Agent 绑在谁身上」的候选实现、或只在改文案时，别读我。

## Purpose

Gives each claimed person an independent agent context that is not a simulated role, not a child of the other person, and not created before that person arrives.

## ADDED Requirements

### Requirement: Claimed participants get independent agent contexts

After two people have each completed the minimum claim of their participant slot, the system MUST provide each with a distinct agent execution context. The two contexts MUST NOT be master and servant. They MUST NOT be two roles inside one prompt. The participant identity MUST be owned by Queqiao, not inferred from having a session.

#### Scenario: Two claimed people have two bindings
- **WHEN** participant A is claimed and participant B later claims the invitation
- **THEN** Queqiao MUST store two participant records
- **AND** each record MUST have its own agent binding
- **AND** the two agent identities MUST be different

#### Scenario: Session is not the person
- **WHEN** an agent session is created for a claimed participant
- **THEN** Queqiao MUST keep participant id, account id, relation id, and claim state outside that session
- **AND** the session id MUST be stored only as the current execution binding

### Requirement: Unclaimed person is not impersonated by an agent

Until a person claims their participant slot, the system MUST NOT create an agent that speaks as that person. Registering the first user MAY create that user's agent and an invited slot for the other person. It MUST NOT mint an agent that represents the invitee.

#### Scenario: After A registers, B has no speaking agent
- **WHEN** A registers a relation and invites B
- **THEN** participant A MUST be claimed and have an agent
- **AND** participant B MUST be invited
- **AND** no agent MUST exist that is bound to B

#### Scenario: B agent appears only after claim
- **WHEN** B opens the invitation and completes minimum onboarding
- **THEN** participant B MUST become claimed
- **AND** only then MAY the system create B's agent binding

### Requirement: Peer agents are not parent and child

The agent created for the second claimed participant MUST be a peer of the first. It MUST NOT be created as a child, subagent, or delegated worker of the first participant's agent.

#### Scenario: B is not A's subagent
- **WHEN** both A and B are claimed and both agents exist
- **THEN** B's agent MUST NOT list A's agent as parent
- **AND** disposing or stopping A's agent MUST NOT be the only way B's agent exists

### Requirement: A shared relation event advances both sides without mixing private context

When a claimed relation records a semantic event, the system MUST project it separately for each claimed participant and MUST deliver each projection only into that participant's agent context. Each participant's stored context MUST be allowed to grow. The two contexts MUST NOT collapse into one shared summary. A canary that exists only in A's context MUST NOT appear in B's model-facing input.

#### Scenario: Event fans out to both claimed agents
- **WHEN** both A and B are claimed and semantic event E1 is written
- **THEN** A's agent MUST receive A's projection of E1
- **AND** B's agent MUST receive B's projection of E1
- **AND** both participants' context stores MUST change

#### Scenario: Private canary does not cross
- **WHEN** A's context contains canary `A_ONLY_7F31` and B's context contains canary `B_ONLY_91AC`
- **AND** a shared semantic event is delivered to both agents
- **THEN** B's model-facing input MUST NOT contain `A_ONLY_7F31`
- **AND** A's model-facing input MUST NOT contain `B_ONLY_91AC`

#### Scenario: One-sided update is a failure
- **WHEN** a shared semantic event is written while both participants are claimed
- **THEN** it is a failure if only one participant's context or agent trace changes
