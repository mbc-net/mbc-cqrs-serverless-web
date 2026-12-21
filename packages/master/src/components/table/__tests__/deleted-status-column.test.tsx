import React from 'react'
import { render, screen } from '@testing-library/react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { createDeletedStatusColumn } from '../deleted-status-column'

interface TestRow {
  isDeleted: boolean
}

function TestTable({ data }: { data: TestRow[] }) {
  const columns = React.useMemo(
    () => [createDeletedStatusColumn<TestRow>()],
    []
  )
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <table>
      <thead>
        {table.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <th key={header.id}>
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext()
                )}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

describe('createDeletedStatusColumn', () => {
  it('renders header text "削除済み"', () => {
    render(<TestTable data={[]} />)
    expect(screen.getByText('削除済み')).toBeTruthy()
  })

  it('renders "削除済" when isDeleted is true', () => {
    render(<TestTable data={[{ isDeleted: true }]} />)
    expect(screen.getByText('削除済')).toBeTruthy()
  })

  it('renders empty text when isDeleted is false', () => {
    render(<TestTable data={[{ isDeleted: false }]} />)
    const cell = screen.getByRole('cell')
    expect(cell.textContent).toBe('')
  })
})
