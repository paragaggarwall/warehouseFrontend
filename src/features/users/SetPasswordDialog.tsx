import { useState } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { ManagedUser } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { Alert } from '../../components/Alert'
import { succeeded } from '../../components/noticesSlice'
import { signedOut } from '../auth/authSlice'
import { PasswordField } from './fields'
import { FormDialog } from './FormDialog'
import { useSetPasswordMutation } from './usersApi'
import { passwordError } from './validation'

interface Props {
  user: ManagedUser
  isSelf: boolean
  onClose: () => void
}

export function SetPasswordDialog({ user, isSelf, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [setUserPassword, { isLoading }] = useSetPasswordMutation()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function handleSubmit() {
    setFailure(null)
    const problem = passwordError(password)
    setError(problem)
    if (problem) return

    const result = await setUserPassword({ id: user.id, password })
    if (result.error) {
      const apiError = readApiError(result.error)
      setError(apiError.fields.password)
      setFailure(apiError)
      return
    }
    if (isSelf) {
      // The API has just ended every session of this account, including this one.
      dispatch(succeeded('Password changed. Sign in with the new password.'))
      dispatch(signedOut({ expired: false }))
      return
    }
    dispatch(succeeded(`Password set for ${user.username}.`))
    onClose()
  }

  return (
    <FormDialog
      title={`Set password for ${user.username}`}
      submitLabel="Set password"
      busy={isLoading}
      failure={failure}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      {isSelf ? (
        <Alert tone="warning">This is your account. You will be signed out.</Alert>
      ) : (
        <p className="text-sm text-muted">They will be signed out everywhere.</p>
      )}
      <PasswordField
        value={password}
        error={error}
        onChange={(value) => {
          setPassword(value)
          setError(undefined)
        }}
      />
    </FormDialog>
  )
}
