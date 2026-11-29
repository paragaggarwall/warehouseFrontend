import { Field, Input, Label } from '@headlessui/react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'

import { readApiError } from '../../api/errors'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { inputClass, labelClass } from '../../components/fieldStyles'
import { useLoginMutation } from './authApi'
import { signedIn } from './authSlice'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const { token, ended } = useAppSelector((state) => state.auth)
  const location = useLocation()
  const [login, { isLoading, error }] = useLoginMutation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  // Return to the page that sent the visitor here, if there was one.
  if (token) {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = await login({ username, password })
    if (result.data) dispatch(signedIn(result.data.token))
  }

  const problem = error ? readApiError(error) : null

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-lg border border-line bg-white">
        <div className="hazard-tape h-3" aria-hidden="true" />
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <h1 className="font-sign text-3xl font-bold">Sign in to the warehouse</h1>

          {ended === 'expired' && !problem && (
            <Alert tone="warning">Your session ended. Sign in again.</Alert>
          )}
          {problem && (
            <Alert tone="error">
              {problem.status === undefined
                ? 'Cannot reach the server. Check your connection and try again.'
                : problem.message}
            </Alert>
          )}

          <Field>
            <Label className={labelClass}>Username</Label>
            <Input
              className={inputClass}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </Field>
          <Field>
            <Label className={labelClass}>Password</Label>
            <Input
              className={inputClass}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </Button>
          {isLoading && (
            <p className="text-sm text-muted">
              The first request can take about a minute if the server has been idle.
            </p>
          )}
        </form>
      </div>
    </main>
  )
}
