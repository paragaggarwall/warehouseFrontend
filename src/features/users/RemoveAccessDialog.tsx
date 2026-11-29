import { useState } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { ManagedUser } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { succeeded } from '../../components/noticesSlice'
import { FormDialog } from './FormDialog'
import { useRemoveAccessMutation } from './usersApi'

export function RemoveAccessDialog({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const dispatch = useAppDispatch()
  const [removeAccess, { isLoading }] = useRemoveAccessMutation()
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function handleSubmit() {
    setFailure(null)
    const result = await removeAccess(user.id)
    if (result.error) {
      setFailure(readApiError(result.error))
      return
    }
    dispatch(succeeded(`Removed access for ${user.username}.`))
    onClose()
  }

  return (
    <FormDialog
      title="Remove access"
      submitLabel="Remove access"
      danger
      busy={isLoading}
      failure={failure}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <p>
        Remove access for <strong className="wrap-anywhere">{user.username}</strong>? They are
        signed out at once and cannot sign in again. Their pallet history is kept. This cannot
        be undone here.
      </p>
    </FormDialog>
  )
}
