import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import EditMasterData from '../index'

const mockAccess = jest.fn()
jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockAccess(),
}))
const mockToast = jest.fn()
jest.mock('../../../../components/ui/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}))

const http = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}
let mockUser = { tenantCode: 'mbc' }
jest.mock('../../../../provider', () => ({
  useHttpClient: () => http,
  useUrlProvider: () => ({ EDIT_DATA_PAGE_URL: '/d' }),
  useUserContext: () => mockUser,
}))

let mockParams: any = {}
const search = new URLSearchParams()
jest.mock('next/navigation', () => ({
  useParams: () => mockParams,
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => search,
}))
jest.mock('../../../../lib/hook/useSubscribeMessage', () => ({
  useSubscribeCommandStatus: () => ({ start: jest.fn() }),
}))
jest.mock('../../../../lib/hook/useHealthCheck', () => () => undefined)
jest.mock('../../../../lib/stores/hooks', () => ({
  useLoadingStore: () => ({ closeLoading: jest.fn() }),
}))
jest.mock('../../../../components/MDEditor', () => ({ MDEditor: () => null }))
jest.mock('../../../../components/JSONEditorComponent', () => () => null)
jest.mock('../../../../components/JsonEditor', () => ({}))
jest.mock('../../../../components/RichTextEditor', () => ({}))
jest.mock('../../../edit-master-settings/components/field-editor', () => ({
  Editor: () => null,
}))
jest.mock('../../components/AddJsonData', () => () => <button>json</button>)
jest.mock('../../checkExistCode', () => ({ isCodeUnique: async () => true }))

const access = (over = {}) => ({
  loading: false,
  enabled: true,
  systems: [],
  canRead: () => true,
  canWrite: () => true,
  writableSystems: [],
  ...over,
})

const setting: any = {
  pk: 'MASTER#mbc',
  sk: 'MASTER_SETTING#X',
  id: 'MASTER#mbc#MASTER_SETTING#X',
  systemId: 'sys-setting',
  attributes: { fields: [] },
}
const row: any = {
  pk: 'MASTER#mbc',
  sk: 'X#A1',
  code: 'A1',
  name: 'Row',
  tenantCode: 'mbc',
  systemId: 'sys-row',
  attributes: {},
}

const mockGets = (data: any) =>
  http.get.mockImplementation((url: string) =>
    Promise.resolve({
      data: url.includes('setting') || url.includes('SETTING') ? setting : data,
    })
  )

beforeEach(() => {
  jest.clearAllMocks()
  mockUser = { tenantCode: 'mbc' }
  mockAccess.mockReturnValue(access())
  search.set('typeCodeId', 'MASTER#mbc#MASTER_SETTING#X')
  search.set('typeCode', 'MASTER_SETTING#X')
  mockParams = {}
  jest.spyOn(console, 'error').mockImplementation(() => undefined)
})

const renderEdit = async (data = row) => {
  mockParams = { pk: 'MASTER#mbc', sk: 'X#A1' }
  mockGets(data)
  render(<EditMasterData />)
  await screen.findByText('コード')
}

describe('data form system scoping', () => {
  it('hides save and edit without canWrite on the row owner', async () => {
    const canWrite = jest.fn(() => false)
    mockAccess.mockReturnValue(access({ canWrite }))
    await renderEdit()
    expect(canWrite).toHaveBeenCalledWith('sys-row', 'X')
    expect(screen.queryByText('編集')).toBeNull()
    expect(screen.queryByText('削除')).toBeNull()
    expect(screen.queryByText('json')).toBeNull()
  })

  it('shows edit and delete with canWrite', async () => {
    await renderEdit()
    expect(screen.getByText('編集')).toBeTruthy()
    expect(screen.getByText('削除')).toBeTruthy()
  })

  it('hides restore without canWrite', async () => {
    mockAccess.mockReturnValue(access({ canWrite: () => false }))
    await renderEdit({ ...row, isDeleted: true })
    expect(screen.queryByText('復旧')).toBeNull()
  })

  it('uses the setting owner when creating', async () => {
    const canWrite = jest.fn(() => true)
    mockAccess.mockReturnValue(access({ canWrite }))
    mockGets(undefined)
    render(<EditMasterData />)
    await screen.findByText('コード')
    expect(canWrite).toHaveBeenCalledWith('sys-setting', 'X')
  })

  it('never sends systemId for a data row', async () => {
    http.put.mockResolvedValue({ data: { requestId: 'r', pk: 'p', sk: 's' } })
    await renderEdit()
    fireEvent.click(screen.getByText('編集'))
    fireEvent.change(screen.getAllByRole('textbox')[1], {
      target: { value: 'Row2' },
    })
    fireEvent.click(screen.getByText('登録'))
    await waitFor(() => expect(http.put).toHaveBeenCalled())
    expect(http.put.mock.calls[0][1]).not.toHaveProperty('systemId')
  })

  it('never sends systemId when creating a data row', async () => {
    http.post.mockResolvedValue({ data: { requestId: 'r', pk: 'p', sk: 's' } })
    mockGets(undefined)
    render(<EditMasterData />)
    await screen.findByText('コード')
    fireEvent.change(screen.getAllByRole('textbox')[0], {
      target: { value: 'N1' },
    })
    fireEvent.change(screen.getAllByRole('textbox')[1], {
      target: { value: 'Name' },
    })
    fireEvent.click(screen.getByText('登録'))
    await waitFor(() => expect(http.post).toHaveBeenCalled())
    expect(http.post.mock.calls[0][1]).not.toHaveProperty('systemId')
  })

  it('shows the permission message on a 403 save', async () => {
    http.put.mockRejectedValue({ response: { status: 403 } })
    await renderEdit()
    fireEvent.click(screen.getByText('編集'))
    fireEvent.change(screen.getAllByRole('textbox')[1], {
      target: { value: 'Row2' },
    })
    fireEvent.click(screen.getByText('登録'))
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'この操作を行う権限がありません。',
        })
      )
    )
  })

  it('keeps the generic save error when the feature is off', async () => {
    mockAccess.mockReturnValue(access({ enabled: false }))
    http.put.mockRejectedValue({ response: { status: 403 } })
    await renderEdit()
    fireEvent.click(screen.getByText('編集'))
    fireEvent.change(screen.getAllByRole('textbox')[1], {
      target: { value: 'Row2' },
    })
    fireEvent.click(screen.getByText('登録'))
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'ネットワークまたはサーバーエラーの可能性があります。',
        })
      )
    )
  })
})
