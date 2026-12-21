import React from 'react'
import { ColumnDef } from '@tanstack/react-table'

export function createDeletedStatusColumn<
  TData extends { isDeleted?: boolean },
>(): ColumnDef<TData> {
  return {
    accessorKey: 'isDeleted',
    meta: { size: '100px' },
    header: () => <div className="px-4 text-center font-bold">削除済み</div>,
    cell: ({ row }) => (
      <div className="text-center">
        {row.original.isDeleted ? '削除済' : ''}
      </div>
    ),
  }
}
