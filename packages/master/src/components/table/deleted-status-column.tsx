import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Check, X } from 'lucide-react'

export function createDeletedStatusColumn<
  TData extends { isDeleted?: boolean },
>(): ColumnDef<TData> {
  return {
    accessorKey: 'isDeleted',
    meta: { size: '100px' },
    header: () => <div className="px-4 text-center font-bold">削除済み</div>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        {row.original.isDeleted ? (
          <Check className="text-destructive h-4 w-4" aria-label="削除済み" />
        ) : (
          <X className="text-muted-foreground h-4 w-4" aria-label="未削除" />
        )}
      </div>
    ),
  }
}
