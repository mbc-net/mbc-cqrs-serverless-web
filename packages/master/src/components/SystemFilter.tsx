import React from 'react'
import { useMasterAccess } from '../lib/access/MasterAccessProvider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

// Radix Select rejects an empty item value, so "all" travels as a sentinel.
const ALL = '__all__'

export function SystemFilter({
  value,
  onChange,
}: {
  value?: string
  onChange(value: string): void
}) {
  const { enabled, systems } = useMasterAccess()
  if (!enabled) return null
  return (
    <Select
      value={value || ALL}
      onValueChange={(v) => onChange(v === ALL ? '' : v)}
    >
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>すべて</SelectItem>
        {systems.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
