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
import { SHARED_SYSTEM_ID } from '../../../lib/access/masterAccess'

const LABEL = 'システム'

export default function SettingSystemField({
  control,
  editedSystemId,
  isEdit,
  disabled,
}: {
  control: Control<any>
  editedSystemId?: string
  isEdit: boolean
  disabled?: boolean
}) {
  const { enabled, systems, writableSystems } = useMasterAccess()
  const { field } = useController({ control, name: 'systemId' })
  const onlyId = writableSystems.length === 1 ? writableSystems[0].id : ''

  useEffect(() => {
    if (enabled && !isEdit && onlyId && !field.value) field.onChange(onlyId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isEdit, onlyId])

  if (!enabled) return null

  if (isEdit) {
    const id = editedSystemId || SHARED_SYSTEM_ID
    return (
      <div className="flex w-full flex-col gap-2">
        <span className="font-semibold">{LABEL}</span>
        <div data-testid="setting-system-readonly" className="text-sm">
          {systems.find((s) => s.id === id)?.label ?? id}
        </div>
      </div>
    )
  }

  return (
    <FormField
      control={control}
      name="systemId"
      render={({ field }) => (
        <CustomFormItem label={LABEL} required>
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
