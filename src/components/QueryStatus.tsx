import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

import { readApiError } from '../api/errors'
import { Alert } from './Alert'
import { Button } from './Button'

/** Shown while a page has no data yet: still loading, or the first request failed. */
export function NotLoaded({
  what,
  error,
  onRetry,
}: {
  what: string
  error: FetchBaseQueryError | SerializedError | undefined
  onRetry: () => void
}) {
  if (!error) return <p role="status">Loading {what}…</p>
  return (
    <div className="space-y-3">
      <Alert tone="error">
        Could not load {what}. {readApiError(error).message}
      </Alert>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}

/** Shown on a polling page when a refresh fails and older data is still on screen. */
export function StaleWarning({ what, since }: { what: string; since: number | undefined }) {
  return (
    <Alert tone="warning">
      Cannot refresh {what}. Showing it as of {new Date(since ?? 0).toLocaleTimeString()}.
      Retrying.
    </Alert>
  )
}
