import { AxiosError } from 'axios'
import {
  canAccess,
  getAccessErrorMessage,
  getSettingCode,
  getWritableSystems,
  MasterAccessGrant,
  systemLabel,
} from '../masterAccess'

const g = (
  systemId: string,
  settingCode: string,
  write: boolean,
  read = true
): MasterAccessGrant => ({ systemId, settingCode, read, write })

const axiosError = (status: number, message?: string) =>
  new AxiosError('fail', undefined, undefined, undefined, {
    status,
    data: { message },
  } as any)

describe('canAccess', () => {
  it('treats a missing systemId as shared', () => {
    expect(canAccess([g('shared', '*', false)], undefined, 'X', 'read')).toBe(
      true
    )
  })
  it('lets write imply read', () => {
    expect(canAccess([g('a', 'X', true, false)], 'a', 'X', 'read')).toBe(true)
  })
  it('does not let read imply write', () => {
    expect(canAccess([g('a', 'X', false)], 'a', 'X', 'write')).toBe(false)
  })
  it('matches * for system and for setting code', () => {
    expect(canAccess([g('*', '*', true)], 'any', 'Y', 'write')).toBe(true)
  })
  it('denies a setting code outside the grant', () => {
    expect(canAccess([g('a', 'X', true)], 'a', 'Y', 'read')).toBe(false)
  })
  it('unions grants', () => {
    const grants = [g('a', 'X', false), g('a', 'Y', true)]
    expect(canAccess(grants, 'a', 'Y', 'write')).toBe(true)
  })
})

describe('getWritableSystems', () => {
  const systems = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ]
  it('lists a system with a write grant on one setting', () => {
    expect(getWritableSystems(systems, [g('a', 'X', true)])).toEqual([
      systems[0],
    ])
  })
  it('offers only named systems under a * grant', () => {
    expect(
      getWritableSystems([{ id: 'lobo', label: 'L' }], [g('*', '*', true)])
    ).toEqual([{ id: 'lobo', label: 'L' }])
  })
})

describe('helpers', () => {
  it('resolves a system label, falling back to the raw id and shared', () => {
    const systems = [
      { id: 'a', label: 'System A' },
      { id: 'shared', label: '共通' },
    ]
    expect(systemLabel(systems, 'a')).toBe('System A')
    expect(systemLabel(systems, 'zzz')).toBe('zzz')
    expect(systemLabel(systems, undefined)).toBe('共通')
    expect(systemLabel([], '')).toBe('shared')
  })
  it('reads the setting code from both key shapes', () => {
    expect(getSettingCode('MASTER_SETTING#X')).toBe('X')
    expect(getSettingCode('X#A1')).toBe('X')
  })
})

describe('getAccessErrorMessage', () => {
  it('returns the permission message for 403 when enabled', () => {
    expect(getAccessErrorMessage(axiosError(403), true)).toBe(
      'この操作を行う権限がありません。'
    )
  })
  it('returns the server message for 400 when enabled', () => {
    expect(getAccessErrorMessage(axiosError(400, 'bad system'), true)).toBe(
      'bad system'
    )
  })
  it('returns undefined for other statuses', () => {
    expect(getAccessErrorMessage(axiosError(500), true)).toBeUndefined()
  })
  it('returns undefined when not enabled', () => {
    expect(getAccessErrorMessage(axiosError(403), false)).toBeUndefined()
  })
})
