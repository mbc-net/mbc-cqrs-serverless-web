import { mapResultToBulkItem } from '../bulk-json-mapper'

const setting = (extra: Record<string, unknown> = {}) =>
  ({
    kind: 'setting',
    value: { name: 'n', code: 'c', settingValue: {}, ...extra },
  }) as any

describe('mapResultToBulkItem systemId', () => {
  it('carries systemId for settings', () => {
    expect(mapResultToBulkItem(setting({ systemId: 'sys1' })).systemId).toBe(
      'sys1'
    )
  })

  it('does not carry systemId for data', () => {
    const item = mapResultToBulkItem({
      kind: 'data',
      value: {
        settingCode: 's',
        code: 'c',
        name: 'n',
        seq: 1,
        attributes: {},
        systemId: 'sys1',
      },
    } as any)
    expect('systemId' in item).toBe(false)
  })

  it('omits the key when absent', () => {
    expect('systemId' in mapResultToBulkItem(setting())).toBe(false)
    expect('systemId' in mapResultToBulkItem(setting({ systemId: 5 }))).toBe(
      false
    )
  })
})
