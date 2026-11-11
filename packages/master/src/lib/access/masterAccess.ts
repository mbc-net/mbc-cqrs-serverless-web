import { getErrorMessage } from '../utils/getErrorMessage'

export type SystemOption = { id: string; label: string }
export type MasterAccessGrant = {
  systemId: string
  settingCode: string
  read: boolean
  write: boolean
}

export const SHARED_SYSTEM_ID = 'shared'

export const PERMISSION_DENIED_MESSAGE = 'この操作を行う権限がありません。'

export function canAccess(
  grants: MasterAccessGrant[],
  systemId: string | undefined,
  settingCode: string,
  action: 'read' | 'write'
): boolean {
  const system = systemId || SHARED_SYSTEM_ID
  return grants.some(
    (g) =>
      (g.systemId === '*' || g.systemId === system) &&
      (g.settingCode === '*' || g.settingCode === settingCode) &&
      (action === 'read' ? g.read || g.write : g.write)
  )
}

export function getWritableSystems(
  systems: SystemOption[],
  grants: MasterAccessGrant[]
): SystemOption[] {
  return systems.filter((s) =>
    grants.some((g) => g.write && (g.systemId === '*' || g.systemId === s.id))
  )
}

export function systemLabel(
  systems: SystemOption[],
  systemId?: string
): string {
  const id = systemId || SHARED_SYSTEM_ID
  return systems.find((s) => s.id === id)?.label ?? id
}

// MASTER_SETTING#X => X, X#A1 => X
export function getSettingCode(sk: string): string {
  const withoutPrefix = sk.startsWith('MASTER_SETTING#')
    ? sk.slice('MASTER_SETTING#'.length)
    : sk
  return withoutPrefix.split('#')[0]
}

export function getAccessErrorMessage(
  error: unknown,
  enabled: boolean
): string | undefined {
  if (!enabled) return undefined
  const status = (error as { response?: { status?: number } })?.response?.status
  if (status === 403) return PERMISSION_DENIED_MESSAGE
  if (status === 400) return getErrorMessage(error)
  return undefined
}
