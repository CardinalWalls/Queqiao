CREATE TABLE users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE web_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);

CREATE TABLE relations (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK(status IN ('INVITING','ACTIVE','ARCHIVED')),
  created_by_user_id TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE participants (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (1,2)),
  status TEXT NOT NULL CHECK(status IN ('CLAIMED','DISABLED')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(relation_id, ordinal),
  UNIQUE(relation_id, user_id)
);

CREATE TABLE participant_slots (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (2)),
  state TEXT NOT NULL CHECK(state IN ('INVITED_UNCLAIMED','CLAIMED','REVOKED')),
  invited_by_participant_id TEXT NOT NULL REFERENCES participants(id),
  claimed_participant_id TEXT REFERENCES participants(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  UNIQUE(relation_id, ordinal)
);

CREATE TABLE participant_packages (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id),
  schema_version INTEGER NOT NULL,
  city TEXT NOT NULL,
  timezone TEXT NOT NULL,
  current_state_json TEXT NOT NULL,
  recent_event_json TEXT NOT NULL,
  partner_hypothesis_json TEXT NOT NULL,
  relationship_context_json TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE working_stack_items (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  content TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('ACTIVE','ARCHIVED','SHARED')),
  visibility TEXT NOT NULL CHECK(visibility IN ('OWNER_RUNTIME_ONLY','PARTNER_SHARED')),
  share_approved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_stack_owner ON working_stack_items(participant_id, state);

CREATE TABLE artifacts (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  owner_participant_id TEXT NOT NULL REFERENCES participants(id),
  kind TEXT NOT NULL CHECK(kind IN ('TEXT','AUDIO','IMAGE','LINK')),
  storage_ref TEXT NOT NULL,
  mime_type TEXT,
  visibility TEXT NOT NULL CHECK(visibility IN ('OWNER_ONLY','RELATION_APPROVED')),
  approved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE agent_bindings (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id),
  dsh_session_id TEXT NOT NULL UNIQUE,
  preset_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('ALLOCATED','ACTIVE','FAILED')),
  failure_code TEXT,
  last_started_at INTEGER,
  last_disposed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE dsh_session_references (
  dsh_session_id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL UNIQUE REFERENCES participants(id),
  persistence_kind TEXT NOT NULL CHECK(persistence_kind IN ('DSH_JSONL')),
  preset_id TEXT NOT NULL,
  first_durable_at INTEGER,
  last_resumed_at INTEGER,
  last_known_seq INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE semantic_events (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  actor_participant_id TEXT REFERENCES participants(id),
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK(visibility IN ('RELATION','ACTOR_ONLY','SYSTEM')),
  causation_id TEXT,
  correlation_id TEXT,
  occurred_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_events_relation_time ON semantic_events(relation_id, occurred_at, id);

CREATE TABLE invites (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  slot_id TEXT NOT NULL REFERENCES participant_slots(id),
  created_by_participant_id TEXT NOT NULL REFERENCES participants(id),
  token_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','CLAIMED','REVOKED','EXPIRED')),
  expires_at INTEGER NOT NULL,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE heartbeat_tasks (
  id TEXT PRIMARY KEY,
  relation_id TEXT NOT NULL REFERENCES relations(id),
  owner_participant_id TEXT NOT NULL REFERENCES participants(id),
  recipient_participant_id TEXT REFERENCES participants(id),
  recipient_slot_id TEXT REFERENCES participant_slots(id),
  artifact_id TEXT REFERENCES artifacts(id),
  state TEXT NOT NULL CHECK(state IN ('DRAFT','ARMED','PENDING','COMPLETED','CANCELLED')),
  condition_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE agent_requests (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  client_message_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('PENDING','COMPLETED','FAILED','INDETERMINATE')),
  response_text TEXT,
  error_code TEXT,
  dsh_seq_before INTEGER,
  dsh_seq_after INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(participant_id, client_message_id)
);

CREATE TABLE http_idempotency (
  route TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('PENDING','COMPLETED','FAILED')),
  response_status INTEGER,
  response_json TEXT,
  web_session_id TEXT REFERENCES web_sessions(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(route, idempotency_key)
);

CREATE TABLE tool_operation_receipts (
  operation_key TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  tool_name TEXT NOT NULL,
  canonical_result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
