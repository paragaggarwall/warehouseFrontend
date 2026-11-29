import type { Role } from '../../src/api/types'

export const ROLES: Role[] = ['admin', 'auditor', 'technician']

export const API_URL = (
  process.env.API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  process.env.REACT_APP_API_BASE_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

export interface Credentials {
  username: string
  password: string
}

/** A demo account from the EVAL_* variables. Nothing is hard-coded. */
export function account(role: Role): Credentials {
  const prefix = `EVAL_${role.toUpperCase()}`
  const username = process.env[`${prefix}_USERNAME`]
  const password = process.env[`${prefix}_PASSWORD`]
  if (!username || !password) {
    throw new Error(`Set ${prefix}_USERNAME and ${prefix}_PASSWORD (in the shell or .env).`)
  }
  return { username, password }
}
