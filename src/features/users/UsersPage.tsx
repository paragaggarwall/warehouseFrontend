import { useState } from 'react'
import { useOutletContext } from 'react-router'

import type { ManagedUser, User } from '../../api/types'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { DataTable, type Column } from '../../components/DataTable'
import { formatDateTime } from '../../components/format'
import { NotLoaded } from '../../components/QueryStatus'
import { ROLE_LABELS } from '../auth/permissions'
import { ChangeRoleDialog } from './ChangeRoleDialog'
import { CreateUserDialog } from './CreateUserDialog'
import { RemoveAccessDialog } from './RemoveAccessDialog'
import { SetPasswordDialog } from './SetPasswordDialog'
import { useGetUsersQuery } from './usersApi'

type Action = 'role' | 'password' | 'remove'
type OpenDialog = { type: 'create' } | { type: Action; user: ManagedUser } | null

export function UsersPage() {
  const me = useOutletContext<User>()
  const { data: users, error, refetch } = useGetUsersQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  })
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const close = () => setDialog(null)

  if (!users) return <NotLoaded what="the users" error={error} onRetry={refetch} />

  function actions(user: ManagedUser) {
    if (!user.is_active) return <span className="text-muted">None</span>
    // Admin accounts can only have their password set. The API enforces this too.
    const available: [Action, string][] =
      user.role === 'admin'
        ? [['password', 'Set password']]
        : [
            ['role', 'Change role'],
            ['password', 'Set password'],
            ['remove', 'Remove access'],
          ]
    return (
      <span className="flex flex-wrap gap-2">
        {available.map(([type, label]) => (
          <Button
            key={type}
            variant="secondary"
            className="text-sm"
            aria-label={`${label} for ${user.username}`}
            onClick={() => setDialog({ type, user })}
          >
            {label}
          </Button>
        ))}
      </span>
    )
  }

  const columns: Column<ManagedUser>[] = [
    {
      header: 'Username',
      cell: (user) => (
        <>
          <strong>{user.username}</strong>
          {user.id === me.id && ' (you)'}
        </>
      ),
    },
    { header: 'Role', cell: (user) => ROLE_LABELS[user.role] },
    { header: 'Access', cell: (user) => (user.is_active ? 'Active' : 'Removed') },
    { header: 'Created', cell: (user) => formatDateTime(user.date_joined) },
    { header: 'Actions', cell: actions, fullWidthOnPhone: true },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sign text-3xl font-bold">Users</h1>
        <Button onClick={() => setDialog({ type: 'create' })}>Create user</Button>
      </div>
      {error && <Alert tone="warning">Could not refresh the list. It may be out of date.</Alert>}

      <div className="rounded-lg border border-line bg-white p-3">
        <DataTable label="Users" columns={columns} rows={users} rowKey={(user) => user.id} />
      </div>

      {dialog?.type === 'create' && <CreateUserDialog onClose={close} />}
      {dialog?.type === 'role' && <ChangeRoleDialog user={dialog.user} onClose={close} />}
      {dialog?.type === 'password' && (
        <SetPasswordDialog user={dialog.user} isSelf={dialog.user.id === me.id} onClose={close} />
      )}
      {dialog?.type === 'remove' && <RemoveAccessDialog user={dialog.user} onClose={close} />}
    </div>
  )
}
