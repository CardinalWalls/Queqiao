/**
 * 我把 Domain 服务和施工 fixture 组装给 Gateway。
 * 要改认领 fixture / bootstrap 投影 / onboarding 时读我。不要在这里调 DSH create。
 */
import type Database from 'better-sqlite3'
import {
  CLAIMED_FIXTURE,
  completeAgentRequest,
  countActiveWorkingStack,
  createInvite,
  createWebSession,
  createWorkingStackItem,
  getAgentRequest,
  getActiveInviteForRelation,
  getBinding,
  getPackage,
  getParticipant,
  getParticipantByUser,
  getRelation,
  getSlotForRelation,
  getUser,
  gs01Facts,
  insertAgentRequest,
  inspectInviteByToken,
  inviteRawToken,
  listActiveWorkingStack,
  listReceiptsForParticipant,
  listSemanticEvents,
  markBindingActive,
  markBindingFailed,
  newId,
  onboardA,
  seedClaimedFixture,
  seedClaimedPair,
  snapshotForParticipant,
  updateParticipantState,
  userIdForSessionToken,
  type OnboardInput,
} from '@queqiao/persistence-sqlite'
import type { ScopedToolDependencies } from '@queqiao/queqiao-tools'
import { rememberPayloadFor } from './remember-this-turn.ts'

export { CLAIMED_FIXTURE }
export {
  agentTurnText,
  beginRememberTurn,
  endRememberTurn,
  extractRememberPayload,
} from './remember-this-turn.ts'

export const ONBOARDING_FIRST_TURN =
  'The participant has just completed onboarding. Greet them as their Queqiao Agent, reflect only the supplied current state and intent, and invite them to tell you what they want to work on first.'

const COOKIE_TTL = Number(process.env.QUEQIAO_SESSION_TTL_SECONDS ?? 604800)

export function domainToolsFor(db: Database.Database, participantId: string, publicOrigin: string): ScopedToolDependencies {
  return {
    participantId,
    publicOrigin,
    createWorkingStack: (args) => createWorkingStackItem(db, {
      ...args,
      content: rememberPayloadFor(args.participantId) ?? args.content,
    }),
    listWorkingStack: (id, state, limit) =>
      listActiveWorkingStack(db, id, limit)
        .filter((row) => state === 'ACTIVE' || row.state === state)
        .map((row) => ({
          itemId: row.id,
          content: row.content,
          state: row.state,
          visibility: row.visibility,
          updatedAt: row.updated_at,
        })),
    updateState: (args) => updateParticipantState(db, args),
    createInvite: (args) => createInvite(db, { ...args, publicOrigin }),
  }
}

export function loadClaimedParticipant(db: Database.Database, participantId: string, publicOrigin: string) {
  const participant = getParticipant(db, participantId)
  if (!participant) {
    throw Object.assign(new Error('PARTICIPANT_NOT_FOUND'), { code: 'PARTICIPANT_NOT_CLAIMED' })
  }
  const binding = getBinding(db, participantId)
  if (!binding) {
    throw Object.assign(new Error('BINDING_NOT_FOUND'), { code: 'PARTICIPANT_NOT_CLAIMED' })
  }
  return {
    participant,
    binding,
    snapshot: snapshotForParticipant(db, participantId),
    domainTools: domainToolsFor(db, participantId, publicOrigin),
  }
}

export function seedAndLogin(db: Database.Database): {
  fixture: typeof CLAIMED_FIXTURE
  created: boolean
  cookieToken: string
} {
  const seeded = seedClaimedFixture(db)
  const cookieToken = createWebSession(db, CLAIMED_FIXTURE.userId, COOKIE_TTL)
  return { ...seeded, cookieToken }
}

export function viewerFromCookie(db: Database.Database, rawToken: string | undefined) {
  if (!rawToken) return undefined
  const userId = userIdForSessionToken(db, rawToken)
  if (!userId) return undefined
  const user = getUser(db, userId)
  const participant = getParticipantByUser(db, userId)
  if (!user || !participant) return undefined
  return { user, participant }
}

export function bootstrapProjection(db: Database.Database, participantId: string, publicOrigin?: string) {
  const participant = getParticipant(db, participantId)
  if (!participant) throw new Error('PARTICIPANT_NOT_FOUND')
  const relation = getRelation(db, participant.relation_id)
  const pack = getPackage(db, participantId)
  const slot = getSlotForRelation(db, participant.relation_id)
  const user = getUser(db, participant.user_id)
  const items = listActiveWorkingStack(db, participantId)
  const invite = getActiveInviteForRelation(db, participant.relation_id)
  return {
    viewer: { displayName: user?.display_name ?? 'A' },
    relation: { status: relation?.status ?? 'INVITING' },
    participant: {
      ordinal: participant.ordinal,
      status: participant.status,
    },
    partnerSlot: { state: slot?.state ?? 'INVITED_UNCLAIMED' },
    package: pack
      ? {
          city: pack.city,
          timezone: pack.timezone,
          currentState: JSON.parse(pack.current_state_json),
          recentEvent: JSON.parse(pack.recent_event_json),
          version: pack.version,
        }
      : null,
    workingStackCount: countActiveWorkingStack(db, participantId),
    workingStack: items.map((item) => ({
      itemId: item.id,
      content: item.content,
      state: item.state,
      visibility: item.visibility,
    })),
    activeInvite:
      invite && publicOrigin
        ? {
            url: `${publicOrigin}/invite/${inviteRawToken(invite.id)}`,
            expiresAt: invite.expires_at,
          }
        : invite
          ? { expiresAt: invite.expires_at }
          : null,
  }
}

export function productOnboardingResponse(
  db: Database.Database,
  participantId: string,
  publicOrigin: string,
  agentMessage?: string,
) {
  const domain = bootstrapProjection(db, participantId, publicOrigin)
  return {
    viewer: domain.viewer,
    relation: domain.relation,
    participant: { ordinal: domain.participant.ordinal },
    partnerSlot: domain.partnerSlot,
    package: domain.package,
    agent: agentMessage ? { message: agentMessage } : undefined,
  }
}

export function parseOnboardInput(body: Record<string, unknown>): OnboardInput | undefined {
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : ''
  const city = typeof body.city === 'string' ? body.city.trim() : ''
  const timezone = typeof body.timezone === 'string' ? body.timezone.trim() : ''
  const partnerCity = typeof body.partnerCity === 'string' ? body.partnerCity.trim() : ''
  const currentIntent = typeof body.currentIntent === 'string' ? body.currentIntent.trim() : ''
  const currentState = body.currentState as { label?: string; note?: string } | undefined
  const recentEvent = body.recentEvent as {
    summary?: string
    place?: string
    whyItMatters?: string
    desiredResponse?: string
  } | undefined
  const partnerHypothesis = body.partnerHypothesis as { summary?: string; confidence?: string } | undefined
  if (
    !displayName ||
    !city ||
    !timezone ||
    !partnerCity ||
    !currentIntent ||
    !currentState?.label ||
    !recentEvent?.summary ||
    !partnerHypothesis?.summary
  ) {
    return undefined
  }
  return {
    displayName,
    city,
    timezone,
    currentState: { label: currentState.label, note: currentState.note },
    recentEvent: {
      summary: recentEvent.summary,
      place: recentEvent.place,
      whyItMatters: recentEvent.whyItMatters,
      desiredResponse: recentEvent.desiredResponse,
    },
    partnerCity,
    partnerHypothesis: {
      summary: partnerHypothesis.summary,
      confidence: partnerHypothesis.confidence,
    },
    currentIntent,
  }
}

export function commitOnboarding(db: Database.Database, input: OnboardInput) {
  return onboardA(db, input, COOKIE_TTL)
}

export function sqliteEvidence(db: Database.Database, participantId: string) {
  const participant = getParticipant(db, participantId)
  return {
    participant,
    binding: getBinding(db, participantId),
    package: getPackage(db, participantId),
    workingStack: listActiveWorkingStack(db, participantId),
    workingStackCount: countActiveWorkingStack(db, participantId),
    semanticEvents: participant ? listSemanticEvents(db, participant.relation_id) : [],
    receipts: listReceiptsForParticipant(db, participantId),
    gs01: gs01Facts(db, participantId),
  }
}

export {
  completeAgentRequest,
  createInvite,
  createWorkingStackItem,
  getAgentRequest,
  gs01Facts,
  insertAgentRequest,
  inspectInviteByToken,
  listActiveWorkingStack,
  markBindingActive,
  markBindingFailed,
  newId,
  seedClaimedPair,
}
