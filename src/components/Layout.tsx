import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

import type { Role, User } from '../api/types'
import { useAppDispatch } from '../app/hooks'
import { useLogoutMutation } from '../features/auth/authApi'
import { signedOut } from '../features/auth/authSlice'
import { canManageUsers, canViewDashboard, ROLE_LABELS } from '../features/auth/permissions'
import { Button } from './Button'

const PAGES: { to: string; label: string; allow: (role: Role) => boolean }[] = [
  { to: '/', label: 'Map', allow: () => true },
  { to: '/shuttle', label: 'Shuttle', allow: () => true },
  { to: '/dashboard', label: 'Dashboard', allow: canViewDashboard },
  { to: '/users', label: 'Users', allow: canManageUsers },
]

export function Layout({ user, children }: { user: User; children: ReactNode }) {
  const dispatch = useAppDispatch()
  const [logout, { isLoading }] = useLogoutMutation()

  async function handleSignOut() {
    // Sign out locally even if the server cannot be reached.
    await logout()
    dispatch(signedOut({ expired: false }))
  }

  return (
    <div className="min-h-dvh">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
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
        <nav aria-label="Main" className="mx-auto flex max-w-4xl px-1">
          {PAGES.filter((page) => page.allow(user.role)).map((page) => (
            <NavLink
              key={page.to}
              to={page.to}
              end
              className={({ isActive }) =>
                `flex min-h-11 items-center border-b-4 px-3 font-semibold ${
                  isActive ? 'border-safety' : 'border-transparent text-white/75 hover:text-white'
                }`
              }
            >
              {page.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-5">{children}</main>
    </div>
  )
}
