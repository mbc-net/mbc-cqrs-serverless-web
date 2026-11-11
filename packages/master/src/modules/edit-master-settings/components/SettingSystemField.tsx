'use client'

import React, { useEffect } from 'react'
import { Control, useController } from 'react-hook-form'

import CustomFormItem from '../../../components/form/CustomFormItem'
import { FormControl, FormField } from '../../../components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select'
import { useMasterAccess } from '../../../lib/access/MasterAccessProvider'
import { systemLabel } from '../../../lib/access/masterAccess'
import { cn } from '../../../lib/utils'

const LABEL = 'システム'

export default function SettingSystemField({
  control,
  editedSystemId,
  isEdit,
  disabled,
  className,
}: {
  control: Control<any>
  editedSystemId?: string
  isEdit: boolean
  disabled?: boolean
  className?: string
}) {
  const { enabled, systems, writableSystems } = useMasterAccess()
  const { field } = useController({ control, name: 'systemId' })
  const onlyId = writableSystems.length === 1 ? writableSystems[0].id : ''

  // Re-runs on field.value: Radix Select emits '' when it remounts with a value set,
  // which would otherwise leave the only option unselected.
  useEffect(() => {
    if (enabled && !isEdit && onlyId && !field.value) field.onChange(onlyId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isEdit, onlyId, field.value])

  if (!enabled) return null

  if (isEdit) {
    return (
      <div className={cn('flex w-full flex-col gap-2', className)}>
        <span className="font-semibold">{LABEL}</span>
        <div data-testid="setting-system-readonly" className="text-sm">
          {systemLabel(systems, editedSystemId)}
        </div>
      </div>
    )
  }

  return (
    <FormField
      control={control}
      name="systemId"
      render={({ field }) => (
        <CustomFormItem label={LABEL} required className={className}>
          <Select
            value={field.value || ''}
            onValueChange={field.onChange}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="システムを選択してください" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {writableSystems.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CustomFormItem>
      )}
    />
  )
}
