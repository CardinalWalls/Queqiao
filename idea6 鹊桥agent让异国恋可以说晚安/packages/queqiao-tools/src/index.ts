/**
 * 我登记鹊桥 M0 四个 scoped tool。要改工具名字或入参时读我。要改 Domain 表结构时去 persistence-sqlite。
 */
import { createHash } from 'node:crypto'
import { loadPinnedDshRuntime } from '@queqiao/dsh-pinned-runtime'
import {
  assertToolNameMap,
  wireNameOf,
  type QueqiaoCapabilityId,
} from './tool-name-map.ts'

export {
  assertToolNameMap,
  capabilityOf,
  wireNameOf,
  LOGICAL_TO_WIRE,
  QUEQIAO_M0_CAPABILITY_IDS,
  QUEQIAO_M0_WIRE_NAMES,
  QUEQIAO_M0_WIRE_NAMES as QUEQIAO_M0_TOOL_NAMES,
} from './tool-name-map.ts'

export type ScopedToolDependencies = {
  participantId: string
  publicOrigin: string
  createWorkingStack: (args: {
    participantId: string
    content: string
    operationKey: string
  }) => { itemId: string; state: string; visibility: string; createdAt: number }
  listWorkingStack: (participantId: string, state: string, limit: number) => Array<{
    itemId: string
    content: string
    state: string
    visibility: string
    updatedAt: number
  }>
  updateState: (args: {
    participantId: string
    label: string
    note?: string
    operationKey: string
  }) => unknown
  createInvite: (args: {
    participantId: string
    expiresInHours: number
    operationKey: string
  }) => { inviteId: string; url: string; expiresAt: number }
}

function operationKey(sessionId: string, callId: string, toolName: string): string {
  return createHash('sha256').update(`${sessionId}:${callId}:${toolName}`).digest('hex')
}

function sessionAndCall(exec: { agent?: { session: { id: unknown } }; callId: unknown }): {
  sessionId: string
  callId: string
} {
  if (!exec.agent) throw new Error('Queqiao tools require an owning agent session')
  return { sessionId: String(exec.agent.session.id), callId: String(exec.callId) }
}

export async function registerScopedQueqiaoTools(
  agentCtx: { tools: { register: (definition: unknown) => unknown } },
  deps: ScopedToolDependencies,
): Promise<void> {
  assertToolNameMap()
  const { defineTool } = await loadPinnedDshRuntime()
  const owner = deps.participantId
  const createId: QueqiaoCapabilityId = 'working_stack.create'
  const listId: QueqiaoCapabilityId = 'working_stack.list'
  const stateId: QueqiaoCapabilityId = 'participant.update_state'
  const inviteId: QueqiaoCapabilityId = 'invite.create'

  agentCtx.tools.register(defineTool({
    name: wireNameOf(createId),
    description:
      'Save a private working-stack note for this participant only. The partner cannot see it. Use this when the participant asks to remember something in their own workspace.',
    parameters: {
      content: {
        type: 'string',
        required: true,
        description: 'The text to remember, 1 to 4000 characters.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          itemId: { type: 'string', required: true },
          state: { type: 'string', required: true },
          visibility: { type: 'string', required: true },
          createdAt: { type: 'integer', required: true },
        },
      },
      render: (_args: unknown, value: { itemId: string }) => [{
        type: 'text',
        text: `Saved private working-stack item ${value.itemId}. The partner cannot see it.`,
      }],
    },
    execute: (args: { content: string }, exec: { agent?: { session: { id: unknown } }; callId: unknown }) => {
      const text = String(args.content ?? '').trim()
      if (text.length < 1 || text.length > 4000) throw new Error('INVALID_STACK_CONTENT')
      const ids = sessionAndCall(exec)
      return Promise.resolve(deps.createWorkingStack({
        participantId: owner,
        content: text,
        operationKey: operationKey(ids.sessionId, ids.callId, createId),
      }))
    },
  }))

  agentCtx.tools.register(defineTool({
    name: wireNameOf(listId),
    description: 'List this participant private working-stack items. Default ACTIVE, max 20.',
    parameters: {
      state: {
        type: 'string',
        description: 'ACTIVE, ARCHIVED, or SHARED. Default ACTIVE.',
      },
      limit: {
        type: 'integer',
        description: '1 to 20. Default 20.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                itemId: { type: 'string', required: true },
                content: { type: 'string', required: true },
                state: { type: 'string', required: true },
                visibility: { type: 'string', required: true },
                updatedAt: { type: 'integer', required: true },
              },
            },
          },
        },
      },
      render: (_args: unknown, value: { items: unknown[] }) => [{
        type: 'text',
        text: `Working stack has ${value.items.length} item(s).`,
      }],
    },
    execute: (args: { state?: string; limit?: number }) => {
      const state = args.state ?? 'ACTIVE'
      const limit = Math.min(20, Math.max(1, Number(args.limit ?? 20)))
      return Promise.resolve({ items: deps.listWorkingStack(owner, state, limit) })
    },
  }))

  agentCtx.tools.register(defineTool({
    name: wireNameOf(stateId),
    description: 'Update this participant current self-reported state.',
    parameters: {
      label: { type: 'string', required: true, description: 'Short state label, 1 to 80 characters.' },
      note: { type: 'string', description: 'Optional note, up to 500 characters.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          packageVersion: { type: 'integer', required: true },
          currentState: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              label: { type: 'string', required: true },
              note: { type: 'string' },
              selfReportedAt: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args: unknown, value: { currentState: { label: string } }) => [{
        type: 'text',
        text: `Updated current state to ${value.currentState.label}.`,
      }],
    },
    execute: (args: { label: string; note?: string }, exec: { agent?: { session: { id: unknown } }; callId: unknown }) => {
      const label = String(args.label ?? '').trim()
      if (label.length < 1 || label.length > 80) throw new Error('INVALID_STATE_LABEL')
      const ids = sessionAndCall(exec)
      return Promise.resolve(deps.updateState({
        participantId: owner,
        label,
        note: args.note,
        operationKey: operationKey(ids.sessionId, ids.callId, stateId),
      }))
    },
  }))

  agentCtx.tools.register(defineTool({
    name: wireNameOf(inviteId),
    description: 'Create an invite URL for the unclaimed partner slot. Do not invent approval.',
    parameters: {
      expiresInHours: {
        type: 'integer',
        description: '1 to 168 hours. Default 72.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          inviteId: { type: 'string', required: true },
          url: { type: 'string', required: true },
          expiresAt: { type: 'integer', required: true },
        },
      },
      render: (_args: unknown, value: { url: string }) => [{
        type: 'text',
        text: `Invite URL: ${value.url}`,
      }],
    },
    execute: (args: { expiresInHours?: number }, exec: { agent?: { session: { id: unknown } }; callId: unknown }) => {
      const hours = Number(args.expiresInHours ?? 72)
      if (!Number.isInteger(hours) || hours < 1 || hours > 168) throw new Error('INVALID_EXPIRES')
      const ids = sessionAndCall(exec)
      return Promise.resolve(deps.createInvite({
        participantId: owner,
        expiresInHours: hours,
        operationKey: operationKey(ids.sessionId, ids.callId, inviteId),
      }))
    },
  }))
}
