import React from 'react'
import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { Form } from '../../../../components/ui/form'
import SettingSystemField from '../SettingSystemField'

const mockUse = jest.fn()
jest.mock('../../../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockUse(),
}))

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
const b = { id: 'b', label: 'System B' }

function Host(props: { isEdit: boolean; editedSystemId?: string }) {
  const form = useForm({ defaultValues: { systemId: '' } })
  return (
    <Form {...form}>
      <SettingSystemField control={form.control} {...props} />
      <output data-testid="val">{form.watch('systemId')}</output>
    </Form>
  )
}

describe('SettingSystemField', () => {
  it('renders nothing when the feature is off', () => {
    mockUse.mockReturnValue({
      enabled: false,
      systems: [],
      writableSystems: [],
    })
    const { container } = render(<Host isEdit={false} />)
    expect(screen.queryByText('システム')).toBeNull()
    expect(container.querySelector('select')).toBeNull()
  })

  it('preselects the only option', () => {
    mockUse.mockReturnValue({
      enabled: true,
      systems: [a, b],
      writableSystems: [a],
    })
    render(<Host isEdit={false} />)
    expect(screen.getByText('システム')).toBeTruthy()
    expect(screen.getByTestId('val').textContent).toBe('a')
  })

  it('does not preselect with several options', () => {
    mockUse.mockReturnValue({
      enabled: true,
      systems: [a, b],
      writableSystems: [a, b],
    })
    render(<Host isEdit={false} />)
    expect(screen.getByTestId('val').textContent).toBe('')
  })

  it('shows the system read-only when editing', () => {
    mockUse.mockReturnValue({
      enabled: true,
      systems: [a, b],
      writableSystems: [a],
    })
    const { container, rerender } = render(<Host isEdit editedSystemId="b" />)
    expect(screen.getByTestId('setting-system-readonly').textContent).toBe(
      'System B'
    )
    expect(container.querySelector('select')).toBeNull()
    rerender(<Host isEdit editedSystemId="zzz" />)
    expect(screen.getByTestId('setting-system-readonly').textContent).toBe(
      'zzz'
    )
    rerender(<Host isEdit />)
    expect(screen.getByTestId('setting-system-readonly').textContent).toBe(
      'shared'
    )
  })
})
