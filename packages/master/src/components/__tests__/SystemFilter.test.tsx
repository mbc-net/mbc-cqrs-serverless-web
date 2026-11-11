import React from 'react'
import { render, screen } from '@testing-library/react'
import { SystemFilter } from '../SystemFilter'

const mockUse = jest.fn()
jest.mock('../../lib/access/MasterAccessProvider', () => ({
  useMasterAccess: () => mockUse(),
}))

// Radix Select needs pointer APIs jsdom lacks; render a plain select instead.
jest.mock('../ui/select', () => ({
  Select: ({ value, onValueChange, children }: any) => (
    <select
      data-testid="sel"
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
    >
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

const systems = [
  { id: 'a', label: 'System A' },
  { id: 'shared', label: 'Shared' },
]

describe('SystemFilter', () => {
  it('renders nothing when the feature is off', () => {
    mockUse.mockReturnValue({ enabled: false, systems: [] })
    const { container } = render(<SystemFilter onChange={jest.fn()} />)
    expect(container.innerHTML).toBe('')
  })

  it('lists systems and reports a selection', () => {
    mockUse.mockReturnValue({ enabled: true, systems })
    const onChange = jest.fn()
    render(<SystemFilter value="" onChange={onChange} />)
    expect(screen.getByText('System A')).toBeTruthy()
    expect(screen.getByText('すべて')).toBeTruthy()
    const sel = screen.getByTestId('sel') as HTMLSelectElement
    sel.value = 'a'
    sel.dispatchEvent(new Event('change', { bubbles: true }))
    expect(onChange).toHaveBeenCalledWith('a')
  })

  it('reports an empty string when すべて is chosen', () => {
    mockUse.mockReturnValue({ enabled: true, systems })
    const onChange = jest.fn()
    render(<SystemFilter value="a" onChange={onChange} />)
    const sel = screen.getByTestId('sel') as HTMLSelectElement
    sel.value = '__all__'
    sel.dispatchEvent(new Event('change', { bubbles: true }))
    expect(onChange).toHaveBeenCalledWith('')
  })
})
