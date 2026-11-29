import { Navigate, Route, Routes } from 'react-router'

import { Notices } from './components/Notices'
import { LoginPage } from './features/auth/LoginPage'
import { canManageUsers, canViewDashboard } from './features/auth/permissions'
import { RequireAuth } from './features/auth/RequireAuth'
import { RequireRole } from './features/auth/RequireRole'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { MapPage } from './features/map/MapPage'
import { ShuttlePage } from './features/shuttle/ShuttlePage'
import { UsersPage } from './features/users/UsersPage'

export function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* Everything nested here needs a signed-in user. */}
        <Route element={<RequireAuth />}>
          <Route path="/" element={<MapPage />} />
          <Route path="/shuttle" element={<ShuttlePage />} />
          <Route element={<RequireRole allow={canViewDashboard} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
          <Route element={<RequireRole allow={canManageUsers} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Notices />
    </>
  )
}
