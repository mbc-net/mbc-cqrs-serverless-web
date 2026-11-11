import React from 'react'
import { render, screen } from '@testing-library/react'
import MasterSetting from '../index'

const mockGet = jest.fn()
let capturedGetData: (d: any) => Promise<any>
const mockAccess = jest.fn()

jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockAccess(),
}))
jest.mock('../../../../lib/hook/usePagination', () => ({
  usePagination: ({ getData }: any) => {
    capturedGetData = getData
    return {
      searchProps: {},
      paginate: {
        count: 1,
        results: [
          {
            id: '1',
            code: 'S#X',
            name: 'n',
            attributes: {},
            systemId: undefined,
          },
        ],
      },
      executeSearch: jest.fn().mockResolvedValue({}),
      onSubmitSearch: jest.fn(),
      isCalledSearch: false,
      handlePaginationChange: jest.fn(),
      handleSortChange: jest.fn(),
    }
  },
}))
jest.mock('../../../../lib/hook/useHealthCheck', () => ({
  __esModule: true,
  default: jest.fn(),
}))
jest.mock('../../../../lib/hook/useNavigation', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}))
jest.mock('../../../../lib/hook/useLoadingForm', () => {
  const { useForm } = require('react-hook-form')
  return {
    useLoadingForm: (p: any) => {
      const f = useForm(p)
      return { ...f, form: f, loadingStore: { closeLoading: jest.fn() } }
    },
  }
})
jest.mock('../../../../provider', () => ({
  useHttpClient: () => ({ get: mockGet }),
  useUrlProvider: () => ({}),
  useUserContext: () => ({ tenantCode: 't' }),
}))
jest.mock('../../../../components/JsonEditor', () => ({}))
jest.mock('../../../../components/table/data-table', () => ({
  DataTable: ({ columns, data }: any) => (
    <div data-testid="table">
      {columns.map((c: any) => c.id ?? c.accessorKey).join(',')}
    </div>
  ),
}))
jest.mock('../../components/AddJsonData', () => ({
  __esModule: true,
  default: () => <div>AddJsonData</div>,
}))
jest.mock('../../../../components/SystemFilter', () => ({
  SystemFilter: () => <div>SystemFilter</div>,
}))
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children }: any) => <a>{children}</a>,
}))

const off = { loading: false, enabled: false, systems: [], writableSystems: [] }
const on = (writable: any[]) => ({
  loading: false,
  enabled: true,
  systems: [{ id: 'a', label: 'A' }],
  writableSystems: writable,
})

describe('MasterSetting list', () => {
  beforeEach(() => {
    mockGet.mockReset()
    mockGet.mockResolvedValue({ data: { total: 0, items: [] } })
    mockAccess.mockReturnValue(off)
  })

  it('sends no systemId when the feature is off', async () => {
    render(<MasterSetting />)
    await capturedGetData({ page: 1, systemId: '' })
    expect(mockGet.mock.calls[0][1].params).not.toHaveProperty('systemId')
  })

  it('sends no systemId when the feature is off even if the query has one', async () => {
    render(<MasterSetting />)
    await capturedGetData({ page: 1, systemId: 'a' })
    expect(mockGet.mock.calls[0][1].params).not.toHaveProperty('systemId')
  })

  it('sends the selected systemId', async () => {
    mockAccess.mockReturnValue(on([]))
    render(<MasterSetting />)
    await capturedGetData({ page: 1, systemId: 'a' })
    expect(mockGet.mock.calls[0][1].params.systemId).toBe('a')
  })

  it('sends no systemId after the filter is cleared', async () => {
    mockAccess.mockReturnValue(on([]))
    render(<MasterSetting />)
    await capturedGetData({ page: 1, systemId: '' })
    expect(mockGet.mock.calls[0][1].params).not.toHaveProperty('systemId')
  })

  it('hides create and import with no writable system', () => {
    mockAccess.mockReturnValue(on([]))
    render(<MasterSetting />)
    expect(screen.queryByText('新規作成')).toBeNull()
    expect(screen.queryByText('AddJsonData')).toBeNull()
  })

  it('hides create and import while loading', () => {
    mockAccess.mockReturnValue({ ...off, loading: true })
    render(<MasterSetting />)
    expect(screen.queryByText('新規作成')).toBeNull()
  })

  it('shows create and import with a writable system', () => {
    mockAccess.mockReturnValue(on([{ id: 'a', label: 'A' }]))
    render(<MasterSetting />)
    expect(screen.getByText('新規作成')).toBeTruthy()
    expect(screen.getByText('AddJsonData')).toBeTruthy()
  })

  it('shows create and import when the feature is off', () => {
    render(<MasterSetting />)
    expect(screen.getByText('新規作成')).toBeTruthy()
    expect(screen.getByText('AddJsonData')).toBeTruthy()
  })

  it('adds the system column only when enabled', () => {
    const { unmount } = render(<MasterSetting />)
    expect(screen.getByTestId('table').textContent).not.toContain('systemId')
    unmount()
    mockAccess.mockReturnValue(on([]))
    render(<MasterSetting />)
    expect(screen.getByTestId('table').textContent).toContain('systemId')
  })
})
