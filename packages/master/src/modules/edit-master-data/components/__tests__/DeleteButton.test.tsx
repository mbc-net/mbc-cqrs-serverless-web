import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import DeleteButton from '../DeleteButton'
import RestoreButton from '../RestoreButton'

const mockAccess = jest.fn()
jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockAccess(),
}))
const mockToast = jest.fn()
jest.mock('../../../../components/ui/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}))
const http = { put: jest.fn(), delete: jest.fn() }
jest.mock('../../../../provider', () => ({ useHttpClient: () => http }))
jest.mock('next/navigation', () => ({ useRouter: () => ({}) }))
jest.mock('../../../../lib/hook/useSubscribeMessage', () => ({
  useSubscribeCommandStatus: () => ({ start: jest.fn() }),
}))
jest.mock('../../templates', () => ({
  ActionButton: { DELETE: 'DELETE', RESTORE: 'RESTORE' },
}))

const item: any = { pk: 'p', sk: 's' }
const forbidden = { response: { status: 403 } }

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, 'error').mockImplementation(() => undefined)
})

const confirm = async (open: string, ok: string) => {
  fireEvent.click(screen.getByText(open))
  const btns = await screen.findAllByText(ok)
  fireEvent.click(btns[btns.length - 1])
}

describe('data DeleteButton / RestoreButton access errors', () => {
  it('shows the permission message on 403 and resets submitting', async () => {
    mockAccess.mockReturnValue({ enabled: true })
    http.delete.mockRejectedValue(forbidden)
    render(
      <DeleteButton tenantCode="mbc" deletedItem={item} onDone={jest.fn()} />
    )
    await confirm('削除', '削除')
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'この操作を行う権限がありません。',
        })
      )
    )
    await waitFor(() =>
      expect(
        (screen.getAllByText('削除')[0].closest('button') as HTMLButtonElement)
          .disabled
      ).toBe(false)
    )
  })

  it('keeps the generic message when the feature is off', async () => {
    mockAccess.mockReturnValue({ enabled: false })
    http.delete.mockRejectedValue(forbidden)
    render(
      <DeleteButton tenantCode="mbc" deletedItem={item} onDone={jest.fn()} />
    )
    await confirm('削除', '削除')
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: '入力内容を確認した上で再度やり直してください。',
        })
      )
    )
  })

  it('shows the permission message on 403 for restore', async () => {
    mockAccess.mockReturnValue({ enabled: true })
    http.put.mockRejectedValue(forbidden)
    render(
      <RestoreButton tenantCode="mbc" restoreItem={item} onDone={jest.fn()} />
    )
    await confirm('復旧', '復旧')
    await waitFor(() =>
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'この操作を行う権限がありません。',
        })
      )
    )
    await waitFor(() =>
      expect(
        (screen.getAllByText('復旧')[0].closest('button') as HTMLButtonElement)
          .disabled
      ).toBe(false)
    )
  })
})
