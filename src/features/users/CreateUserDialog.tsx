import { Description, Field, Input, Label } from '@headlessui/react'
import { useState } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { AssignableRole } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { inputClass, labelClass } from '../../components/fieldStyles'
import { succeeded } from '../../components/noticesSlice'
import { PasswordField, RoleField } from './fields'
import { FormDialog } from './FormDialog'
import { useCreateUserMutation } from './usersApi'
import { passwordError, usernameError } from './validation'

export function CreateUserDialog({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch()
  const [createUser, { isLoading }] = useCreateUserMutation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<AssignableRole | ''>('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [failure, setFailure] = useState<ApiError | null>(null)

  const clear = (field: string) => setErrors((current) => ({ ...current, [field]: undefined }))

  async function handleSubmit() {
    setFailure(null)
    const problems = {
      username: usernameError(username),
      password: passwordError(password),
      role: role ? undefined : 'Choose a role.',
    }
    setErrors(problems)
    if (!role || Object.values(problems).some(Boolean)) return

    const result = await createUser({ username: username.trim(), password, role })
    if (result.error) {
      const apiError = readApiError(result.error)
      setErrors(apiError.fields)
      setFailure(apiError)
      return
    }
    dispatch(succeeded(`Created user ${result.data.username}.`))
    onClose()
  }

  return (
    <FormDialog
      title="Create user"
      submitLabel="Create user"
      busy={isLoading}
      failure={failure}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <Field>
        <Label className={labelClass}>Username</Label>
        <Input
          className={inputClass}
          value={username}
          onChange={(event) => {
            setUsername(event.target.value)
            clear('username')
          }}
          invalid={Boolean(errors.username)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          data-autofocus
        />
        {errors.username && (
          <Description className="mt-1 text-sm text-full">{errors.username}</Description>
        )}
      </Field>
      <PasswordField
        value={password}
        error={errors.password}
        onChange={(value) => {
          setPassword(value)
          clear('password')
        }}
      />
      <RoleField
        value={role}
        error={errors.role}
        onChange={(value) => {
          setRole(value)
          clear('role')
        }}
      />
    </FormDialog>
  )
}
