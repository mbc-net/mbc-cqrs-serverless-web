import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import SettingsForm from '../SettingsForm'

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
  useUrlProvider: () => ({ SETTINGS_PAGE_URL: '/s', DATA_PAGE_URL: '/d' }),
  useUserContext: () => mockUser,
}))

let mockParams: any = {}
jest.mock('next/navigation', () => ({
  useParams: () => mockParams,
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  usePathname: () => '/p',
}))
jest.mock('../../../../lib/hook/useSubscribeMessage', () => ({
  useSubscribeCommandStatus: () => ({ start: jest.fn() }),
}))
jest.mock('../FieldsTable/FieldsTable', () => () => null)
jest.mock('../FieldsTable/AddFieldsForm', () => () => null)
const mockJson = {
  code: 'J',
  name: 'JName',
  attributes: { description: 'd', fields: [] },
}
jest.mock('../AddJsonData', () => (p: any) => (
  <button onClick={() => p.onSave(mockJson)}>json</button>
))
jest.mock('../CopyButton', () => () => <button>copy</button>)
jest.mock('../ListCopyButton', () => () => <button>listcopy</button>)

jest.mock('../../../../components/ui/select', () => ({
  Select: ({ value, onValueChange, children }: any) => (
    <select
      data-testid="sel"
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
    >
      <option value="" />
      {children}
    </select>
  ),
  SelectTrigger: ({ children }: any) => <>{children}</>,
  SelectValue: () => null,
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ value, children }: any) => (
    <option value={value}>{children}</option>
  ),
}))

const a = { id: 'a', label: 'System A' }
const access = (over = {}) => ({
  loading: false,
  enabled: true,
  systems: [a],
  canRead: () => true,
  canWrite: () => true,
  writableSystems: [a],
  ...over,
})

const entity: any = {
  pk: 'MASTER#mbc',
  sk: 'MASTER_SETTING#X',
  id: 'i',
  code: 'X',
  name: 'N',
  tenantCode: 'mbc',
  systemId: 'a',
  attributes: { description: 'd', fields: [] },
}

const renderEdit = () => {
  mockParams = { pk: 'p', sk: 's' }
  return render(<SettingsForm editedData={entity} setEditedData={jest.fn()} />)
}

const fillCreate = () => {
  fireEvent.change(screen.getAllByRole('textbox')[0], {
    target: { value: 'NEW' },
  })
  fireEvent.change(screen.getAllByRole('textbox')[1], {
    target: { value: 'Name' },
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  mockUser = { tenantCode: 'mbc' }
  mockParams = {}
  http.get.mockResolvedValue({ data: { items: [] } })
  http.post.mockImplementation((url: string) =>
    Promise.resolve({
      data: url.includes('check')
        ? false
        : { requestId: 'r', sk: 'X@1', id: 'i' },
    })
  )
  mockAccess.mockReturnValue(access())
})

describe('SettingsForm system scoping', () => {
  it('posts systemId on create', async () => {
    render(<SettingsForm setEditedData={jest.fn()} />)
    fillCreate()
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() =>
      expect(http.post.mock.calls.some(([u]) => !u.includes('check'))).toBe(
        true
      )
    )
    const call = http.post.mock.calls.find(([u]) => !u.includes('check'))
    expect(call[1].systemId).toBe('a')
  })

  it('keeps the chosen system after a JSON import on create', async () => {
    render(<SettingsForm setEditedData={jest.fn()} />)
    fireEvent.click(screen.getByText('json'))
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() =>
      expect(http.post.mock.calls.some(([u]) => !u.includes('check'))).toBe(
        true
      )
    )
    const call = http.post.mock.calls.find(([u]) => !u.includes('check'))
    expect(call[1].systemId).toBe('a')
  })

  it('posts no systemId when the feature is off', async () => {
    mockAccess.mockReturnValue(
      access({ enabled: false, systems: [], writableSystems: [] })
    )
    render(<SettingsForm setEditedData={jest.fn()} />)
    fillCreate()
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() =>
      expect(http.post.mock.calls.some(([u]) => !u.includes('check'))).toBe(
        true
      )
    )
    const call = http.post.mock.calls.find(([u]) => !u.includes('check'))
    expect(call[1]).not.toHaveProperty('systemId')
  })

  it('does not send systemId on update', async () => {
    http.put.mockResolvedValue({ data: { requestId: 'r', sk: 'X@1', id: 'i' } })
    renderEdit()
    fireEvent.click(screen.getByText('編集'))
    fireEvent.change(screen.getAllByRole('textbox')[0], {
      target: { value: 'Name2' },
    })
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() => expect(http.put).toHaveBeenCalled())
    expect(http.put.mock.calls[0][1]).not.toHaveProperty('systemId')
  })

  it('hides edit and delete without canWrite', () => {
    mockAccess.mockReturnValue(access({ canWrite: () => false }))
    renderEdit()
    expect(screen.queryByText('編集')).toBeNull()
    expect(screen.queryByText('削除')).toBeNull()
  })

  it('shows edit and delete with canWrite', () => {
    renderEdit()
    expect(screen.getByText('編集')).toBeTruthy()
    expect(screen.getByText('削除')).toBeTruthy()
  })

  it('keeps edit hidden for another tenant even with canWrite', () => {
    mockUser = { tenantCode: 'other' }
    renderEdit()
    expect(screen.queryByText('編集')).toBeNull()
  })

  it('disables save when no system can be chosen', () => {
    mockAccess.mockReturnValue(access({ writableSystems: [] }))
    render(<SettingsForm setEditedData={jest.fn()} />)
    expect((screen.getByText('保存') as HTMLButtonElement).disabled).toBe(true)
  })

  it('disables save while access is loading', () => {
    mockAccess.mockReturnValue(
      access({ loading: true, enabled: false, writableSystems: [] })
    )
    render(<SettingsForm setEditedData={jest.fn()} />)
    expect((screen.getByText('保存') as HTMLButtonElement).disabled).toBe(true)
  })

  it('shows the permission message on 403', async () => {
    http.post.mockImplementation((url: string) =>
      url.includes('check')
        ? Promise.resolve({ data: false })
        : Promise.reject({ response: { status: 403 } })
    )
    render(<SettingsForm setEditedData={jest.fn()} />)
    fillCreate()
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'この操作を行う権限がありません。',
        })
      )
    )
  })

  it('keeps the generic message when the feature is off', async () => {
    mockAccess.mockReturnValue(
      access({ enabled: false, systems: [], writableSystems: [] })
    )
    http.post.mockImplementation((url: string) =>
      url.includes('check')
        ? Promise.resolve({ data: false })
        : Promise.reject({ response: { status: 403 } })
    )
    render(<SettingsForm setEditedData={jest.fn()} />)
    fillCreate()
    fireEvent.click(screen.getByText('保存'))
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: '入力内容を確認した上で再度やり直してください。',
        })
      )
    )
  })
})
