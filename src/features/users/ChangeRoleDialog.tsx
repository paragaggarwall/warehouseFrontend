import { useState } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { AssignableRole, ManagedUser } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { succeeded } from '../../components/noticesSlice'
import { ROLE_LABELS } from '../auth/permissions'
import { RoleField } from './fields'
import { FormDialog } from './FormDialog'
import { useChangeRoleMutation } from './usersApi'

export function ChangeRoleDialog({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const dispatch = useAppDispatch()
  const [changeRole, { isLoading }] = useChangeRoleMutation()
  // The dialog opens only for non-admins, so the current role is assignable.
  const [role, setRole] = useState<AssignableRole | ''>(user.role as AssignableRole)
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function handleSubmit() {
    if (!role) return
    setFailure(null)
    const result = await changeRole({ id: user.id, role })
    if (result.error) {
      setFailure(readApiError(result.error))
      return
    }
    dispatch(succeeded(`${user.username} is now ${ROLE_LABELS[role]}.`))
    onClose()
  }

  return (
    <FormDialog
      title={`Change role for ${user.username}`}
      submitLabel="Change role"
      busy={isLoading}
      failure={failure}
      submitDisabled={!role || role === user.role}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <RoleField value={role} onChange={setRole} />
      <p className="text-sm text-muted">
        The new permissions apply to their next request, including in open sessions.
      </p>
    </FormDialog>
  )
}
