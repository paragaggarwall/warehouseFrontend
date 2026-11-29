import { Link, Outlet, useOutletContext } from 'react-router'

import type { Role, User } from '../../api/types'
import { ROLE_LABELS } from './permissions'

/** Guards pages inside RequireAuth that only some roles may open. */
export function RequireRole({ allow }: { allow: (role: Role) => boolean }) {
  const user = useOutletContext<User>()

  if (!allow(user.role)) {
    return (
      <div className="space-y-2">
        <h1 className="font-sign text-3xl font-bold">No access</h1>
        <p>The {ROLE_LABELS[user.role]} role cannot open this page.</p>
        <Link to="/" className="font-semibold underline">
          Go to the warehouse map
        </Link>
      </div>
    )
  }

  return <Outlet context={user} />
}
