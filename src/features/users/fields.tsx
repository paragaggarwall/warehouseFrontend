import { Checkbox, Description, Field, Input, Label, Select } from '@headlessui/react'
import { useState } from 'react'

import type { AssignableRole } from '../../api/types'
import { inputClass, labelClass } from '../../components/fieldStyles'
import { ROLE_LABELS } from '../auth/permissions'

const errorClass = 'mt-1 text-sm text-full'
// Admins can hand out only these two roles.
const ASSIGNABLE: AssignableRole[] = ['auditor', 'technician']

export function PasswordField({
  value,
  error,
  onChange,
}: {
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="space-y-2">
      <Field>
        <Label className={labelClass}>New password</Label>
        <Input
          className={inputClass}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          invalid={Boolean(error)}
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
        />
        <Description className={error ? errorClass : 'mt-1 text-sm text-muted'}>
          {error ?? '12-128 characters without spaces.'}
        </Description>
      </Field>
      <Field className="flex min-h-11 items-center gap-2">
        <Checkbox
          checked={visible}
          onChange={setVisible}
          className="group flex size-5 items-center justify-center rounded border border-muted data-checked:bg-ink"
        >
          <span className="hidden text-xs text-white group-data-checked:block" aria-hidden="true">
            ✓
          </span>
        </Checkbox>
        <Label className="text-sm">Show password</Label>
      </Field>
    </div>
  )
}

export function RoleField({
  value,
  error,
  onChange,
}: {
  value: AssignableRole | ''
  error?: string
  onChange: (value: AssignableRole | '') => void
}) {
  return (
    <Field>
      <Label className={labelClass}>Role</Label>
      <Select
        className={inputClass}
        value={value}
        onChange={(event) => onChange(event.target.value as AssignableRole | '')}
        invalid={Boolean(error)}
      >
        <option value="">Choose a role</option>
        {ASSIGNABLE.map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </Select>
      {error && <Description className={errorClass}>{error}</Description>}
    </Field>
  )
}
