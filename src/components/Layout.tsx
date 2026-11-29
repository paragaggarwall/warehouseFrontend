import type { ReactNode } from 'react'

import type { User } from '../api/types'
import { useAppDispatch } from '../app/hooks'
import { useLogoutMutation } from '../features/auth/authApi'
import { signedOut } from '../features/auth/authSlice'
import { ROLE_LABELS } from '../features/auth/permissions'
import { Button } from './Button'

export function Layout({ user, children }: { user: User; children: ReactNode }) {
  const dispatch = useAppDispatch()
  const [logout, { isLoading }] = useLogoutMutation()

  async function handleSignOut() {
    // Sign out locally even if the server cannot be reached.
    await logout()
    dispatch(signedOut({ expired: false }))
  }

  return (
    <div className="min-h-dvh overflow-hidden">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="font-sign text-xl font-bold">Warehouse</span>
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 text-right text-sm leading-tight">
              <div className="truncate font-semibold">{user.username}</div>
              <div className="text-white/75">{ROLE_LABELS[user.role]}</div>
            </div>
            <Button variant="onDark" onClick={handleSignOut} disabled={isLoading}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-2">{children}</main>
    </div>
  )
}
