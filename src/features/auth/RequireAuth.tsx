import { Navigate, Outlet, useLocation } from 'react-router'

import { useAppSelector } from '../../app/hooks'
import { Button } from '../../components/Button'
import { Layout } from '../../components/Layout'
import { useGetMeQuery } from './authApi'

/** Guards the signed-in pages and hands them the current user. */
export function RequireAuth() {
  const { token, ended } = useAppSelector((state) => state.auth)
  const location = useLocation()
  // Polling picks up a role change or removed access without a page reload.
  const { data: user, isError, isFetching, refetch } = useGetMeQuery(undefined, {
    skip: !token,
    pollingInterval: 15_000,
  })

  if (!token) {
    // After a deliberate sign-out, the next person should not land on the last page.
    const state = ended === 'signedOut' ? undefined : { from: location.pathname }
    return <Navigate to="/login" replace state={state} />
  }

  if (!user) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4 text-center">
        {isError && !isFetching ? (
          <>
            <p role="alert">Cannot reach the server.</p>
            <Button onClick={refetch}>Try again</Button>
          </>
        ) : (
          <p role="status">Connecting to the server…</p>
        )}
      </main>
    )
  }

  return (
    <Layout user={user}>
      <Outlet context={user} />
    </Layout>
  )
}
