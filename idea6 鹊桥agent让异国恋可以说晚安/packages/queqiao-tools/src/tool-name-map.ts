/**
 * 我是鹊桥 capability id 到 DeepSeek/DSH wire name 的唯一对照表。
 * 要改模型看得见的工具名、或检查名字会不会撞车时读我。要改 Domain API、SQLite 表或 SemanticEvent 时别读我。
 */
export const LOGICAL_TO_WIRE = {
  'working_stack.create': 'working_stack_create',
  'working_stack.list': 'working_stack_list',
  'participant.update_state': 'participant_update_state',
  'invite.create': 'invite_create',
} as const

export type QueqiaoCapabilityId = keyof typeof LOGICAL_TO_WIRE
export type QueqiaoWireName = (typeof LOGICAL_TO_WIRE)[QueqiaoCapabilityId]

const WIRE_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/

export const QUEQIAO_M0_CAPABILITY_IDS = Object.keys(LOGICAL_TO_WIRE) as QueqiaoCapabilityId[]
export const QUEQIAO_M0_WIRE_NAMES = Object.values(LOGICAL_TO_WIRE) as QueqiaoWireName[]

const WIRE_TO_LOGICAL = Object.fromEntries(
  QUEQIAO_M0_CAPABILITY_IDS.map((logical) => [LOGICAL_TO_WIRE[logical], logical]),
) as Record<QueqiaoWireName, QueqiaoCapabilityId>

export function assertToolNameMap(): void {
  const wires = QUEQIAO_M0_WIRE_NAMES
  const uniqueWires = new Set(wires)
  if (uniqueWires.size !== wires.length) {
    throw new Error('tool-name-map: wire names are not 1:1; a collision would silently merge two capabilities')
  }
  const logicals = QUEQIAO_M0_CAPABILITY_IDS
  if (new Set(logicals).size !== logicals.length) {
    throw new Error('tool-name-map: capability ids are not unique')
  }
  for (const wire of wires) {
    if (wire.includes('.')) {
      throw new Error(`tool-name-map: wire name "${wire}" contains '.' and DeepSeek will reject it`)
    }
    if (!WIRE_PATTERN.test(wire)) {
      throw new Error(`tool-name-map: wire name "${wire}" is not a DeepSeek-compatible function name`)
    }
  }
}

export function wireNameOf(logical: string): QueqiaoWireName {
  const wire = (LOGICAL_TO_WIRE as Record<string, QueqiaoWireName | undefined>)[logical]
  if (!wire) throw new Error(`unknown Queqiao capability id "${logical}"`)
  return wire
}

export function capabilityOf(wire: string): QueqiaoCapabilityId {
  const logical = (WIRE_TO_LOGICAL as Record<string, QueqiaoCapabilityId | undefined>)[wire]
  if (!logical) throw new Error(`unknown Queqiao wire tool name "${wire}"`)
  return logical
}
