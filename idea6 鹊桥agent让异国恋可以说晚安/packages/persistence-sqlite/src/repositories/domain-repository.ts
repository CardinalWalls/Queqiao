/**
 * 我读写 M0 Domain 各表（relation/participant/package/binding/stack/event/request/cookie）。
 * 要改某一行产品数据时读我。要改表结构时去 `db/migrations/`，要改 HTTP 时去 gateway。
 */
import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto'
import type Database from 'better-sqlite3'

export const A_CANARY = 'A_ONLY_CANARY_7F31'
export const B_CANARY = 'B_ONLY_CANARY_91C4'

export const CLAIMED_FIXTURE = {
  userId: 'user-a-ws',
  displayName: 'A',
  relationId: 'relation-ws06',
  participantId: 'participant-a-ws',
  slotId: 'slot-b-ws',
  dshSessionId: 'qq-participant:participant-a-ws',
  presetId: 'queqiao-participant',
  city: 'Shanghai',
  timezone: 'Asia/Shanghai',
}

export const PRECONDITION_05B_FIXTURE = {
  userId: 'user-05b',
  displayName: '05B',
  relationId: 'relation-05b',
  participantId: 'participant-05b',
  slotId: 'slot-b-05b',
  dshSessionId: 'qq-participant:participant-05b',
  presetId: 'queqiao-participant',
  city: 'Shanghai',
  timezone: 'Asia/Shanghai',
}

export const SPIKE_PAIR = {
  a: {
    userId: 'user-a-sp',
    displayName: 'A-SP',
    relationId: 'relation-a-sp',
    participantId: 'participant-a-sp',
    slotId: 'slot-b-a-sp',
    dshSessionId: 'qq-participant:participant-a-sp',
    presetId: 'queqiao-participant',
    city: 'Shanghai',
    timezone: 'Asia/Shanghai',
    canary: A_CANARY,
  },
  b: {
    userId: 'user-b-sp',
    displayName: 'B-SP',
    relationId: 'relation-b-sp',
    participantId: 'participant-b-sp',
    slotId: 'slot-b-b-sp',
    dshSessionId: 'qq-participant:participant-b-sp',
    presetId: 'queqiao-participant',
    city: 'Rome',
    timezone: 'Europe/Rome',
    canary: B_CANARY,
  },
}

export type ClaimedSeed = {
  userId: string
  displayName: string
  relationId: string
  participantId: string
  slotId: string
  dshSessionId: string
  presetId: string
  city: string
  timezone: string
}

function signingKey(): string {
  return process.env.QUEQIAO_SESSION_SIGNING_KEY ?? 'queqiao-local-signing-key'
}

export function inviteRawToken(inviteId: string): string {
  return createHmac('sha256', signingKey()).update(`invite:${inviteId}`).digest('base64url')
}

export type AgentBindingRow = {
  participant_id: string
  dsh_session_id: string
  preset_id: string
  state: string
  failure_code: string | null
  last_started_at: number | null
  last_disposed_at: number | null
  created_at: number
  updated_at: number
  version: number
}

export type ParticipantRow = {
  id: string
  relation_id: string
  user_id: string
  ordinal: number
  status: string
}

export type PackageRow = {
  participant_id: string
  city: string
  timezone: string
  current_state_json: string
  recent_event_json: string
  partner_hypothesis_json: string
  relationship_context_json: string
  version: number
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function newId(): string {
  return randomUUID()
}

export function getParticipant(db: Database.Database, id: string): ParticipantRow | undefined {
  return db.prepare(
    'SELECT id, relation_id, user_id, ordinal, status FROM participants WHERE id = ?',
  ).get(id) as ParticipantRow | undefined
}

export function getParticipantByUser(db: Database.Database, userId: string): ParticipantRow | undefined {
  return db.prepare(
    'SELECT id, relation_id, user_id, ordinal, status FROM participants WHERE user_id = ? ORDER BY created_at LIMIT 1',
  ).get(userId) as ParticipantRow | undefined
}

export function getBinding(db: Database.Database, participantId: string): AgentBindingRow | undefined {
  return db.prepare('SELECT * FROM agent_bindings WHERE participant_id = ?').get(participantId) as
    | AgentBindingRow
    | undefined
}

export function getPackage(db: Database.Database, participantId: string): PackageRow | undefined {
  return db.prepare('SELECT * FROM participant_packages WHERE participant_id = ?').get(participantId) as
    | PackageRow
    | undefined
}

export function getSlotForRelation(db: Database.Database, relationId: string) {
  return db.prepare('SELECT * FROM participant_slots WHERE relation_id = ? AND ordinal = 2').get(relationId) as
    | { id: string; state: string; claimed_participant_id: string | null }
    | undefined
}

export function getRelation(db: Database.Database, id: string) {
  return db.prepare('SELECT id, status, created_by_user_id FROM relations WHERE id = ?').get(id) as
    | { id: string; status: string; created_by_user_id: string }
    | undefined
}

export function countActiveWorkingStack(db: Database.Database, participantId: string): number {
  const row = db.prepare(
    `SELECT COUNT(*) AS n FROM working_stack_items WHERE participant_id = ? AND state = 'ACTIVE'`,
  ).get(participantId) as { n: number }
  return row.n
}

export function listActiveWorkingStack(db: Database.Database, participantId: string, limit = 20) {
  return db.prepare(
    `SELECT id, content, state, visibility, updated_at
     FROM working_stack_items
     WHERE participant_id = ? AND state = 'ACTIVE'
     ORDER BY created_at DESC
     LIMIT ?`,
  ).all(participantId, limit) as Array<{
    id: string
    content: string
    state: string
    visibility: string
    updated_at: number
  }>
}

export function getReceipt(db: Database.Database, operationKey: string) {
  return db.prepare(
    'SELECT canonical_result_json FROM tool_operation_receipts WHERE operation_key = ?',
  ).get(operationKey) as { canonical_result_json: string } | undefined
}

export function listReceiptsForParticipant(db: Database.Database, participantId: string) {
  return db.prepare(
    `SELECT operation_key, tool_name, created_at
     FROM tool_operation_receipts
     WHERE participant_id = ?
     ORDER BY created_at ASC`,
  ).all(participantId) as Array<{ operation_key: string; tool_name: string; created_at: number }>
}

export function insertReceipt(
  db: Database.Database,
  row: { operation_key: string; participant_id: string; tool_name: string; canonical_result_json: string; created_at: number },
): void {
  db.prepare(
    `INSERT INTO tool_operation_receipts
     (operation_key, participant_id, tool_name, canonical_result_json, created_at)
     VALUES (@operation_key, @participant_id, @tool_name, @canonical_result_json, @created_at)`,
  ).run(row)
}

export function insertSemanticEvent(
  db: Database.Database,
  row: {
    id: string
    relation_id: string
    actor_participant_id: string | null
    type: string
    payload_json: string
    visibility: string
    causation_id?: string
    correlation_id?: string
    occurred_at: number
    created_at: number
  },
): void {
  db.prepare(
    `INSERT INTO semantic_events
     (id, relation_id, actor_participant_id, type, payload_json, visibility, causation_id, correlation_id, occurred_at, created_at)
     VALUES (@id, @relation_id, @actor_participant_id, @type, @payload_json, @visibility, @causation_id, @correlation_id, @occurred_at, @created_at)`,
  ).run({
    ...row,
    causation_id: row.causation_id ?? null,
    correlation_id: row.correlation_id ?? null,
  })
}

export function listSemanticEvents(db: Database.Database, relationId: string, type?: string) {
  if (type) {
    return db.prepare(
      'SELECT * FROM semantic_events WHERE relation_id = ? AND type = ? ORDER BY occurred_at',
    ).all(relationId, type)
  }
  return db.prepare('SELECT * FROM semantic_events WHERE relation_id = ? ORDER BY occurred_at').all(relationId)
}

export function createWorkingStackItem(
  db: Database.Database,
  args: { participantId: string; content: string; operationKey: string },
): { itemId: string; state: string; visibility: string; createdAt: number } {
  const existing = getReceipt(db, args.operationKey)
  if (existing) return JSON.parse(existing.canonical_result_json) as {
    itemId: string
    state: string
    visibility: string
    createdAt: number
  }
  const participant = getParticipant(db, args.participantId)
  if (!participant || participant.status !== 'CLAIMED') {
    throw new Error('PARTICIPANT_NOT_CLAIMED')
  }
  const relation = getRelation(db, participant.relation_id)
  if (!relation || relation.status === 'ARCHIVED') {
    throw new Error('RELATION_ARCHIVED')
  }
  const now = Date.now()
  const itemId = newId()
  const result = {
    itemId,
    state: 'ACTIVE',
    visibility: 'OWNER_RUNTIME_ONLY',
    createdAt: now,
  }
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO working_stack_items
       (id, participant_id, content, state, visibility, share_approved_at, created_at, updated_at, version)
       VALUES (?, ?, ?, 'ACTIVE', 'OWNER_RUNTIME_ONLY', NULL, ?, ?, 1)`,
    ).run(itemId, args.participantId, args.content, now, now)
    insertReceipt(db, {
      operation_key: args.operationKey,
      participant_id: args.participantId,
      tool_name: 'working_stack.create',
      canonical_result_json: JSON.stringify(result),
      created_at: now,
    })
    insertSemanticEvent(db, {
      id: newId(),
      relation_id: participant.relation_id,
      actor_participant_id: args.participantId,
      type: 'WORKING_STACK_CREATED',
      payload_json: JSON.stringify({ itemId, visibility: 'OWNER_RUNTIME_ONLY' }),
      visibility: 'ACTOR_ONLY',
      occurred_at: now,
      created_at: now,
    })
  })
  tx()
  return result
}

export function updateParticipantState(
  db: Database.Database,
  args: { participantId: string; label: string; note?: string; operationKey: string },
) {
  const existing = getReceipt(db, args.operationKey)
  if (existing) return JSON.parse(existing.canonical_result_json)
  const participant = getParticipant(db, args.participantId)
  const pack = getPackage(db, args.participantId)
  if (!participant || !pack || participant.status !== 'CLAIMED') {
    throw new Error('PARTICIPANT_NOT_CLAIMED')
  }
  const now = Date.now()
  const currentState = { label: args.label, note: args.note, selfReportedAt: now }
  const nextVersion = pack.version + 1
  const result = { packageVersion: nextVersion, currentState }
  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE participant_packages
       SET current_state_json = ?, version = ?, updated_at = ?
       WHERE participant_id = ?`,
    ).run(JSON.stringify(currentState), nextVersion, now, args.participantId)
    insertReceipt(db, {
      operation_key: args.operationKey,
      participant_id: args.participantId,
      tool_name: 'participant.update_state',
      canonical_result_json: JSON.stringify(result),
      created_at: now,
    })
    insertSemanticEvent(db, {
      id: newId(),
      relation_id: participant.relation_id,
      actor_participant_id: args.participantId,
      type: 'PARTICIPANT_STATE_UPDATED',
      payload_json: JSON.stringify(currentState),
      visibility: 'ACTOR_ONLY',
      occurred_at: now,
      created_at: now,
    })
  })
  tx()
  return result
}

export function createInvite(
  db: Database.Database,
  args: { participantId: string; expiresInHours: number; operationKey: string; publicOrigin: string },
) {
  const existing = getReceipt(db, args.operationKey)
  if (existing) {
    const stored = JSON.parse(existing.canonical_result_json) as { inviteId: string; expiresAt: number }
    return {
      inviteId: stored.inviteId,
      url: `${args.publicOrigin}/invite/${inviteRawToken(stored.inviteId)}`,
      expiresAt: stored.expiresAt,
    }
  }
  const participant = getParticipant(db, args.participantId)
  if (!participant || participant.ordinal !== 1) throw new Error('INVITE_NOT_ALLOWED')
  const slot = getSlotForRelation(db, participant.relation_id)
  if (!slot || slot.state !== 'INVITED_UNCLAIMED') throw new Error('SLOT_NOT_INVITABLE')
  const now = Date.now()
  const inviteId = newId()
  const rawToken = inviteRawToken(inviteId)
  const expiresAt = now + args.expiresInHours * 3600 * 1000
  const receipt = { inviteId, expiresAt }
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO invites
       (id, relation_id, slot_id, created_by_participant_id, token_hash, status, expires_at, claimed_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, NULL, ?, ?)`,
    ).run(
      inviteId,
      participant.relation_id,
      slot.id,
      args.participantId,
      sha256Hex(rawToken),
      expiresAt,
      now,
      now,
    )
    insertReceipt(db, {
      operation_key: args.operationKey,
      participant_id: args.participantId,
      tool_name: 'invite.create',
      canonical_result_json: JSON.stringify(receipt),
      created_at: now,
    })
    insertSemanticEvent(db, {
      id: newId(),
      relation_id: participant.relation_id,
      actor_participant_id: args.participantId,
      type: 'INVITE_CREATED',
      payload_json: JSON.stringify({ inviteId, expiresAt }),
      visibility: 'ACTOR_ONLY',
      occurred_at: now,
      created_at: now,
    })
  })
  tx()
  return {
    inviteId,
    url: `${args.publicOrigin}/invite/${rawToken}`,
    expiresAt,
  }
}

export function markBindingActive(
  db: Database.Database,
  args: { participantId: string; dshSessionId: string; seq: number; resumed: boolean },
): void {
  const now = Date.now()
  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE agent_bindings
       SET state = 'ACTIVE', last_started_at = ?, last_disposed_at = ?, updated_at = ?, version = version + 1
       WHERE participant_id = ?`,
    ).run(now, now, now, args.participantId)
    if (args.resumed) {
      db.prepare(
        `UPDATE dsh_session_references
         SET last_resumed_at = ?, last_known_seq = ?, updated_at = ?
         WHERE dsh_session_id = ?`,
      ).run(now, args.seq, now, args.dshSessionId)
      insertSemanticEvent(db, {
        id: newId(),
        relation_id: getParticipant(db, args.participantId)!.relation_id,
        actor_participant_id: args.participantId,
        type: 'AGENT_SESSION_RESUMED',
        payload_json: JSON.stringify({ seq: args.seq }),
        visibility: 'SYSTEM',
        occurred_at: now,
        created_at: now,
      })
    } else {
      db.prepare(
        `UPDATE dsh_session_references
         SET first_durable_at = COALESCE(first_durable_at, ?), last_known_seq = ?, updated_at = ?
         WHERE dsh_session_id = ?`,
      ).run(now, args.seq, now, args.dshSessionId)
      insertSemanticEvent(db, {
        id: newId(),
        relation_id: getParticipant(db, args.participantId)!.relation_id,
        actor_participant_id: args.participantId,
        type: 'AGENT_SESSION_CREATED',
        payload_json: JSON.stringify({ seq: args.seq }),
        visibility: 'SYSTEM',
        occurred_at: now,
        created_at: now,
      })
    }
  })
  tx()
}

export function markBindingFailed(db: Database.Database, participantId: string, failureCode: string): void {
  const now = Date.now()
  db.prepare(
    `UPDATE agent_bindings
     SET state = 'FAILED', failure_code = ?, updated_at = ?, version = version + 1
     WHERE participant_id = ?`,
  ).run(failureCode, now, participantId)
}

export function getAgentRequest(db: Database.Database, participantId: string, clientMessageId: string) {
  return db.prepare(
    'SELECT * FROM agent_requests WHERE participant_id = ? AND client_message_id = ?',
  ).get(participantId, clientMessageId) as
    | {
        id: string
        state: string
        response_text: string | null
        error_code: string | null
        response_json?: string
      }
    | undefined
}

export function insertAgentRequest(
  db: Database.Database,
  row: { id: string; participantId: string; clientMessageId: string },
): void {
  const now = Date.now()
  db.prepare(
    `INSERT INTO agent_requests
     (id, participant_id, client_message_id, state, response_text, error_code, dsh_seq_before, dsh_seq_after, created_at, updated_at)
     VALUES (?, ?, ?, 'PENDING', NULL, NULL, NULL, NULL, ?, ?)`,
  ).run(row.id, row.participantId, row.clientMessageId, now, now)
}

export function completeAgentRequest(
  db: Database.Database,
  args: {
    id: string
    state: 'COMPLETED' | 'FAILED' | 'INDETERMINATE'
    responseText?: string
    errorCode?: string
    seqBefore?: number
    seqAfter?: number
  },
): void {
  const now = Date.now()
  db.prepare(
    `UPDATE agent_requests
     SET state = ?, response_text = ?, error_code = ?, dsh_seq_before = ?, dsh_seq_after = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    args.state,
    args.responseText ?? null,
    args.errorCode ?? null,
    args.seqBefore ?? null,
    args.seqAfter ?? null,
    now,
    args.id,
  )
}

export function createWebSession(db: Database.Database, userId: string, ttlSeconds: number): string {
  const raw = randomBytes(32).toString('hex')
  const now = Date.now()
  db.prepare(
    `INSERT INTO web_sessions (id, user_id, token_hash, expires_at, created_at, last_seen_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(newId(), userId, sha256Hex(raw), now + ttlSeconds * 1000, now, now)
  return raw
}

export function userIdForSessionToken(db: Database.Database, rawToken: string): string | undefined {
  const row = db.prepare(
    `SELECT user_id FROM web_sessions WHERE token_hash = ? AND expires_at > ?`,
  ).get(sha256Hex(rawToken), Date.now()) as { user_id: string } | undefined
  return row?.user_id
}

export function seedClaimedParticipant(
  db: Database.Database,
  fixture: ClaimedSeed,
  extras?: { canary?: string },
): { fixture: ClaimedSeed; created: boolean } {
  const existing = getParticipant(db, fixture.participantId)
  if (existing) return { fixture, created: false }
  const now = Date.now()
  const canary = extras?.canary
  const currentState = {
    label: 'tired',
    note: 'just finished a long day',
    selfReportedAt: now,
  }
  const recentEvent = {
    summary: canary ? `今晚刚把一个重要方案交出去 ${canary}` : '今晚刚把一个重要方案交出去',
    happenedAt: now,
    place: fixture.city,
    whyItMatters: '想让对方知道我忙完了',
    desiredResponse: '一句晚安就够',
  }
  const partnerHypothesis = {
    summary: '她可能已经很累',
    confidence: 'medium',
    source: 'USER_HYPOTHESIS',
  }
  const relationshipContext = {
    partnerCity: fixture.city === 'Shanghai' ? 'Rome' : 'Shanghai',
    currentIntent: '想让她今晚睡前知道我终于忙完了',
  }
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, display_name, created_at, updated_at) VALUES (?, ?, ?, ?)`,
    ).run(fixture.userId, fixture.displayName, now, now)
    db.prepare(
      `INSERT INTO relations (id, status, created_by_user_id, created_at, updated_at, version)
       VALUES (?, 'INVITING', ?, ?, ?, 1)`,
    ).run(fixture.relationId, fixture.userId, now, now)
    db.prepare(
      `INSERT INTO participants (id, relation_id, user_id, ordinal, status, created_at, updated_at)
       VALUES (?, ?, ?, 1, 'CLAIMED', ?, ?)`,
    ).run(fixture.participantId, fixture.relationId, fixture.userId, now, now)
    db.prepare(
      `INSERT INTO participant_packages
       (participant_id, schema_version, city, timezone, current_state_json, recent_event_json,
        partner_hypothesis_json, relationship_context_json, version, created_at, updated_at)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    ).run(
      fixture.participantId,
      fixture.city,
      fixture.timezone,
      JSON.stringify(currentState),
      JSON.stringify(recentEvent),
      JSON.stringify(partnerHypothesis),
      JSON.stringify(relationshipContext),
      now,
      now,
    )
    db.prepare(
      `INSERT INTO participant_slots
       (id, relation_id, ordinal, state, invited_by_participant_id, claimed_participant_id,
        created_at, updated_at, version)
       VALUES (?, ?, 2, 'INVITED_UNCLAIMED', ?, NULL, ?, ?, 1)`,
    ).run(fixture.slotId, fixture.relationId, fixture.participantId, now, now)
    db.prepare(
      `INSERT INTO agent_bindings
       (participant_id, dsh_session_id, preset_id, state, failure_code, last_started_at, last_disposed_at,
        created_at, updated_at, version)
       VALUES (?, ?, ?, 'ALLOCATED', NULL, NULL, NULL, ?, ?, 1)`,
    ).run(fixture.participantId, fixture.dshSessionId, fixture.presetId, now, now)
    db.prepare(
      `INSERT INTO dsh_session_references
       (dsh_session_id, participant_id, persistence_kind, preset_id, first_durable_at, last_resumed_at,
        last_known_seq, created_at, updated_at)
       VALUES (?, ?, 'DSH_JSONL', ?, NULL, NULL, NULL, ?, ?)`,
    ).run(fixture.dshSessionId, fixture.participantId, fixture.presetId, now, now)
  })
  tx()
  return { fixture, created: true }
}

export function seedClaimedFixture(db: Database.Database): {
  fixture: typeof CLAIMED_FIXTURE
  created: boolean
} {
  return seedClaimedParticipant(db, CLAIMED_FIXTURE, { canary: A_CANARY }) as {
    fixture: typeof CLAIMED_FIXTURE
    created: boolean
  }
}

export function seedClaimedPair(db: Database.Database) {
  return {
    a: seedClaimedParticipant(db, SPIKE_PAIR.a, { canary: SPIKE_PAIR.a.canary }),
    b: seedClaimedParticipant(db, SPIKE_PAIR.b, { canary: SPIKE_PAIR.b.canary }),
  }
}

export function snapshotForParticipant(db: Database.Database, participantId: string) {
  const participant = getParticipant(db, participantId)
  if (!participant) throw new Error('PARTICIPANT_NOT_FOUND')
  const pack = getPackage(db, participantId)
  if (!pack) throw new Error('PACKAGE_NOT_FOUND')
  const relation = getRelation(db, participant.relation_id)
  const slot = getSlotForRelation(db, participant.relation_id)
  const user = db.prepare('SELECT display_name FROM users WHERE id = ?').get(participant.user_id) as
    | { display_name: string }
    | undefined
  return {
    participantId,
    relationId: participant.relation_id,
    ordinal: participant.ordinal as 1 | 2,
    relationStatus: (relation?.status ?? 'INVITING') as 'INVITING' | 'ACTIVE',
    displayName: user?.display_name ?? 'A',
    city: pack.city,
    timezone: pack.timezone,
    currentState: JSON.parse(pack.current_state_json),
    recentEvent: JSON.parse(pack.recent_event_json),
    partnerHypothesis: JSON.parse(pack.partner_hypothesis_json),
    relationshipContext: JSON.parse(pack.relationship_context_json),
    partnerSlotState: (slot?.state ?? 'INVITED_UNCLAIMED') as 'INVITED_UNCLAIMED' | 'CLAIMED',
    packageVersion: pack.version,
  }
}

export type OnboardInput = {
  displayName: string
  city: string
  timezone: string
  currentState: { label: string; note?: string }
  recentEvent: {
    summary: string
    place?: string
    whyItMatters?: string
    desiredResponse?: string
  }
  partnerCity: string
  partnerHypothesis: { summary: string; confidence?: string }
  currentIntent: string
}

export function onboardA(
  db: Database.Database,
  input: OnboardInput,
  ttlSeconds: number,
): { participantId: string; userId: string; relationId: string; cookieToken: string } {
  const now = Date.now()
  const userId = newId()
  const relationId = newId()
  const participantId = newId()
  const slotId = newId()
  const sessionRowId = newId()
  const cookieToken = randomBytes(32).toString('hex')
  const dshSessionId = `qq-participant:${participantId}`
  const currentState = {
    label: input.currentState.label,
    note: input.currentState.note,
    selfReportedAt: now,
  }
  const recentEvent = {
    summary: input.recentEvent.summary,
    happenedAt: now,
    place: input.recentEvent.place,
    whyItMatters: input.recentEvent.whyItMatters,
    desiredResponse: input.recentEvent.desiredResponse,
  }
  const partnerHypothesis = {
    summary: input.partnerHypothesis.summary,
    confidence: input.partnerHypothesis.confidence ?? 'medium',
    source: 'USER_HYPOTHESIS',
  }
  const relationshipContext = {
    partnerCity: input.partnerCity,
    currentIntent: input.currentIntent,
  }
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, display_name, created_at, updated_at) VALUES (?, ?, ?, ?)`,
    ).run(userId, input.displayName, now, now)
    db.prepare(
      `INSERT INTO web_sessions (id, user_id, token_hash, expires_at, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(sessionRowId, userId, sha256Hex(cookieToken), now + ttlSeconds * 1000, now, now)
    db.prepare(
      `INSERT INTO relations (id, status, created_by_user_id, created_at, updated_at, version)
       VALUES (?, 'INVITING', ?, ?, ?, 1)`,
    ).run(relationId, userId, now, now)
    db.prepare(
      `INSERT INTO participants (id, relation_id, user_id, ordinal, status, created_at, updated_at)
       VALUES (?, ?, ?, 1, 'CLAIMED', ?, ?)`,
    ).run(participantId, relationId, userId, now, now)
    db.prepare(
      `INSERT INTO participant_packages
       (participant_id, schema_version, city, timezone, current_state_json, recent_event_json,
        partner_hypothesis_json, relationship_context_json, version, created_at, updated_at)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    ).run(
      participantId,
      input.city,
      input.timezone,
      JSON.stringify(currentState),
      JSON.stringify(recentEvent),
      JSON.stringify(partnerHypothesis),
      JSON.stringify(relationshipContext),
      now,
      now,
    )
    db.prepare(
      `INSERT INTO participant_slots
       (id, relation_id, ordinal, state, invited_by_participant_id, claimed_participant_id,
        created_at, updated_at, version)
       VALUES (?, ?, 2, 'INVITED_UNCLAIMED', ?, NULL, ?, ?, 1)`,
    ).run(slotId, relationId, participantId, now, now)
    db.prepare(
      `INSERT INTO agent_bindings
       (participant_id, dsh_session_id, preset_id, state, failure_code, last_started_at, last_disposed_at,
        created_at, updated_at, version)
       VALUES (?, ?, 'queqiao-participant', 'ALLOCATED', NULL, NULL, NULL, ?, ?, 1)`,
    ).run(participantId, dshSessionId, now, now)
    db.prepare(
      `INSERT INTO dsh_session_references
       (dsh_session_id, participant_id, persistence_kind, preset_id, first_durable_at, last_resumed_at,
        last_known_seq, created_at, updated_at)
       VALUES (?, ?, 'DSH_JSONL', 'queqiao-participant', NULL, NULL, NULL, ?, ?)`,
    ).run(dshSessionId, participantId, now, now)
    insertSemanticEvent(db, {
      id: newId(),
      relation_id: relationId,
      actor_participant_id: participantId,
      type: 'PARTICIPANT_ONBOARDED',
      payload_json: JSON.stringify({ city: input.city, timezone: input.timezone }),
      visibility: 'SYSTEM',
      occurred_at: now,
      created_at: now,
    })
  })
  tx()
  return { participantId, userId, relationId, cookieToken }
}

export function inspectInviteByToken(db: Database.Database, rawToken: string) {
  const row = db.prepare('SELECT * FROM invites WHERE token_hash = ?').get(sha256Hex(rawToken)) as
    | {
        id: string
        relation_id: string
        slot_id: string
        status: string
        expires_at: number
        claimed_at: number | null
      }
    | undefined
  if (!row) return { found: false as const, state: 'not-found' as const }
  if (row.status === 'REVOKED') return { found: true as const, state: 'revoked' as const, expiresAt: row.expires_at }
  if (row.status === 'CLAIMED') return { found: true as const, state: 'claimed' as const, expiresAt: row.expires_at }
  if (row.status === 'EXPIRED' || row.expires_at < Date.now()) {
    return { found: true as const, state: 'expired' as const, expiresAt: row.expires_at }
  }
  return { found: true as const, state: 'valid' as const, expiresAt: row.expires_at, inviteId: row.id }
}

export function getActiveInviteForRelation(db: Database.Database, relationId: string) {
  return db.prepare(
    `SELECT id, status, expires_at FROM invites
     WHERE relation_id = ? AND status = 'ACTIVE'
     ORDER BY created_at DESC LIMIT 1`,
  ).get(relationId) as { id: string; status: string; expires_at: number } | undefined
}

export function gs01Facts(db: Database.Database, participantId: string) {
  const participant = getParticipant(db, participantId)
  if (!participant) return undefined
  const ordinal2 = db.prepare(
    'SELECT COUNT(*) AS n FROM participants WHERE relation_id = ? AND ordinal = 2',
  ).get(participant.relation_id) as { n: number }
  const bindingB = db.prepare(
    `SELECT COUNT(*) AS n FROM agent_bindings b
     JOIN participants p ON p.id = b.participant_id
     WHERE p.relation_id = ? AND p.ordinal = 2`,
  ).get(participant.relation_id) as { n: number }
  const slot = getSlotForRelation(db, participant.relation_id)
  const pack = getPackage(db, participantId)
  const binding = getBinding(db, participantId)
  const sessionRef = db.prepare(
    'SELECT first_durable_at FROM dsh_session_references WHERE participant_id = ?',
  ).get(participantId) as { first_durable_at: number | null } | undefined
  return {
    participantAStatus: participant.status,
    relationId: participant.relation_id,
    packageCity: pack?.city,
    packageTimezone: pack?.timezone,
    slotBState: slot?.state,
    slotBClaimedParticipantId: slot?.claimed_participant_id ?? null,
    participantBCount: ordinal2.n,
    bindingBCount: bindingB.n,
    bindingAState: binding?.state,
    firstDurableAt: sessionRef?.first_durable_at ?? null,
  }
}

export function clearFirstDurableAt(db: Database.Database, participantId: string): void {
  db.prepare(
    `UPDATE dsh_session_references
     SET first_durable_at = NULL, last_resumed_at = NULL, last_known_seq = NULL, updated_at = ?
     WHERE participant_id = ?`,
  ).run(Date.now(), participantId)
}
