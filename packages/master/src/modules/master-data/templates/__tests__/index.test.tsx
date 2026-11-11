import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import MasterData from '../index'

// radix Switch needs ResizeObserver, which jsdom lacks
;(global as any).ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const mockGet = jest.fn()
let capturedGetData: (d: any) => Promise<any>
const mockAccess = jest.fn()
const mockCanWrite = jest.fn()

jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockAccess(),
}))
jest.mock('../../../../lib/hook/usePagination', () => ({
  usePagination: ({ getData }: any) => {
    capturedGetData = getData
    return {
      searchProps: {
        typeCode: 'MASTER_SETTING#X',
        typeCodeId: 'T#MASTER#MASTER_SETTING#X',
      },
      paginate: { count: 0, results: [] },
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
      return {
        ...f,
        form: f,
        loading: false,
        errors: {},
        loadingStore: { closeLoading: jest.fn() },
      }
    },
  }
})
jest.mock('../../../../provider', () => ({
  useHttpClient: () => ({ get: mockGet }),
  useUrlProvider: () => ({}),
  useUserContext: () => ({ tenantCode: 't' }),
}))
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children }: any) => <a>{children}</a>,
}))
jest.mock('src/components/ui/use-toast', () => ({ toast: jest.fn() }), {
  virtual: true,
})
jest.mock('../../../../components/JsonEditor', () => ({}))
jest.mock('../../../../components/LoadingOverlay', () => ({
  __esModule: true,
  default: () => <div>loading</div>,
}))
jest.mock('../../../../components/table/data-table', () => ({
  DataTable: ({ columns }: any) => (
    <div data-testid="table">
      {columns.map((c: any) => c.id ?? c.accessorKey).join(',')}
    </div>
  ),
}))
jest.mock('../../components/ActionBar/AddJsonData', () => ({
  __esModule: true,
  default: () => <div>AddJsonData</div>,
}))
jest.mock('../../../../components/SystemFilter', () => ({
  SystemFilter: () => <div>SystemFilter</div>,
}))

const setting = {
  id: 'T#MASTER#MASTER_SETTING#X',
  pk: 'T#MASTER',
  sk: 'MASTER_SETTING#X',
  code: 'X',
  name: 'n',
  systemId: 'a',
  attributes: { fields: [] },
}
const off = {
  loading: false,
  enabled: false,
  systems: [],
  canWrite: mockCanWrite,
}
const on = {
  loading: false,
  enabled: true,
  systems: [{ id: 'a', label: 'A' }],
  canWrite: mockCanWrite,
}

describe('MasterData list', () => {
  beforeEach(() => {
    mockGet.mockReset()
    mockCanWrite.mockReset()
    mockCanWrite.mockReturnValue(true)
    mockGet.mockImplementation(async (url: string) =>
      url === '/master-data/list'
        ? { data: { total: 0, items: [] } }
        : { data: setting }
    )
    mockAccess.mockReturnValue(off)
  })
  const listCall = () =>
    mockGet.mock.calls.find((c) => c[0] === '/master-data/list')![1].params
  const ready = async () => {
    render(<MasterData />)
    await screen.findByTestId('table')
  }

  it('sends no systemId when the feature is off', async () => {
    await ready()
    await capturedGetData({
      page: 1,
      typeCode: 'MASTER_SETTING#X',
      systemId: '',
    })
    expect(listCall()).not.toHaveProperty('systemId')
  })

  it('sends no systemId when the feature is off even if the query has one', async () => {
    await ready()
    await capturedGetData({
      page: 1,
      typeCode: 'MASTER_SETTING#X',
      systemId: 'a',
    })
    expect(listCall()).not.toHaveProperty('systemId')
  })

  it('sends the selected systemId', async () => {
    mockAccess.mockReturnValue(on)
    await ready()
    await capturedGetData({
      page: 1,
      typeCode: 'MASTER_SETTING#X',
      systemId: 'a',
    })
    expect(listCall().systemId).toBe('a')
  })

  it('sends no systemId after the filter is cleared', async () => {
    mockAccess.mockReturnValue(on)
    await ready()
    await capturedGetData({
      page: 1,
      typeCode: 'MASTER_SETTING#X',
      systemId: '',
    })
    expect(listCall()).not.toHaveProperty('systemId')
  })

  it('hides create and import without canWrite, checking the setting', async () => {
    mockAccess.mockReturnValue(on)
    mockCanWrite.mockReturnValue(false)
    await ready()
    expect(screen.queryByText('新規登録')).toBeNull()
    expect(screen.queryByText('AddJsonData')).toBeNull()
    expect(mockCanWrite).toHaveBeenCalledWith('a', 'X')
  })

  it('shows create and import when the feature is off', async () => {
    await ready()
    expect(screen.getByText('新規登録')).toBeTruthy()
    expect(screen.getByText('AddJsonData')).toBeTruthy()
  })

  it('adds the system column only when enabled', async () => {
    await ready()
    expect(screen.getByTestId('table').textContent).not.toContain('systemId')
  })

  it('shows the system column when enabled', async () => {
    mockAccess.mockReturnValue(on)
    await ready()
    await waitFor(() =>
      expect(screen.getByTestId('table').textContent).toContain('systemId')
    )
  })
})
