import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import NewCopy from '../NewCopy'

const mockAccess = jest.fn()
jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockAccess(),
}))
jest.mock('../../../../components/ui/use-toast', () => ({
  useToast: () => ({ toast: jest.fn() }),
}))

const http = { get: jest.fn(), post: jest.fn() }
jest.mock('../../../../provider', () => ({
  useHttpClient: () => http,
  useUrlProvider: () => ({ getCopySettingPageUrl: () => '/copy' }),
  useUserContext: () => ({ tenantCode: 'mbc' }),
}))
jest.mock('next/navigation', () => ({
  useParams: () => ({ pk: 'MASTER#mbc', sk: 'MASTER_SETTING#X' }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}))
jest.mock('../../../../lib/hook/useLoadingForm', () => ({
  useLoadingForm: () => ({
    form: {},
    control: {},
    handleSubmit: jest.fn(),
    reset: jest.fn(),
    errors: {},
    loading: false,
    loadingStore: { closeLoading: jest.fn() },
  }),
}))
jest.mock('../../../../lib/hook/usePagination', () => ({
  usePagination: () => ({
    searchProps: {},
    paginate: undefined,
    executeSearch: jest.fn().mockResolvedValue({}),
    onSubmitSearch: jest.fn(),
    isCalledSearch: false,
    handlePaginationChange: jest.fn(),
    handleSortChange: jest.fn(),
  }),
}))

const access = (over = {}) => ({
  loading: false,
  enabled: true,
  systems: [],
  canRead: () => true,
  canWrite: () => true,
  writableSystems: [],
  ...over,
})

beforeEach(() => {
  jest.clearAllMocks()
  http.get.mockImplementation((url: string) =>
    Promise.resolve({
      data: url.includes('cci') || Array.isArray(url) ? [] : { systemId: 'a' },
    })
  )
  mockAccess.mockReturnValue(access())
})

describe('NewCopy system scoping', () => {
  it('hides the copy action without canWrite', async () => {
    const canWrite = jest.fn(() => false)
    mockAccess.mockReturnValue(access({ canWrite }))
    render(<NewCopy />)
    await waitFor(() => expect(canWrite).toHaveBeenCalledWith('a', 'X'))
    expect(screen.queryByText('コピー登録')).toBeNull()
    expect(screen.getByText('戻る')).toBeTruthy()
  })

  it('shows the copy action with canWrite', async () => {
    render(<NewCopy />)
    expect(await screen.findByText('コピー登録')).toBeTruthy()
  })

  it('shows the copy action when the feature is off', async () => {
    mockAccess.mockReturnValue(access({ enabled: false, canWrite: () => true }))
    render(<NewCopy />)
    expect(await screen.findByText('コピー登録')).toBeTruthy()
  })
})
