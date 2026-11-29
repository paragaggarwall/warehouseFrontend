import type { Role } from '../../api/types'

// Decides what the UI offers. The API enforces the same rules on every request
// (accounts/permissions.py), so hiding a button or page is never the only protection.
export const canOperateStock = (role: Role) => role === 'admin' || role === 'technician'
export const canViewDashboard = (role: Role) => role === 'admin' || role === 'auditor'
export const canManageUsers = (role: Role) => role === 'admin'

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  auditor: 'Auditor',
  technician: 'Technician',
}
