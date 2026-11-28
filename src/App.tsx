import { Navigate, Route, Routes } from 'react-router'

import { Notices } from './components/Notices'
import { LoginPage } from './features/auth/LoginPage'
import { RequireAuth } from './features/auth/RequireAuth'
import { MapPage } from './features/map/MapPage'

export function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* Everything nested here needs a signed-in user. */}
        <Route element={<RequireAuth />}>
          <Route path="/" element={<MapPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Notices />
    </>
  )
}
