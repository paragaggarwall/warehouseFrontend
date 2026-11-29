// Direct API access, used to prepare data and to check what the server really stored.
// Plain fetch keeps request bodies (and so passwords) out of Playwright's logs.
import type { Dashboard, Pallet, WarehouseMap } from '../../src/api/types'
import { API_URL, type Credentials } from './env'

interface Options {
  token?: string
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
}

export async function api<Body = unknown>(path: string, options: Options = {}) {
  const { token, method = 'GET', body } = options
  const response = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error(`Cannot reach the API at ${API_URL}. Is it running?`)
  })
  const text = await response.text()
  return { status: response.status, body: (text ? JSON.parse(text) : null) as Body }
}

export async function logIn(credentials: Credentials): Promise<string> {
  const { status, body } = await api<{ token: string }>('/api/auth/login/', {
    method: 'POST',
    body: credentials,
  })
  if (status !== 200) {
    throw new Error(
      `Login failed for ${credentials.username} (HTTP ${status}). ` +
        'Seed the API with the same EVAL_* values the tests use.',
    )
  }
  return body.token
}

async function read<Body>(path: string, token: string): Promise<Body> {
  const { status, body } = await api<Body>(path, { token })
  if (status !== 200) throw new Error(`GET ${path} returned HTTP ${status}`)
  return body
}

export const getMap = (token: string) => read<WarehouseMap>('/api/map/', token)
export const getDashboard = (token: string) => read<Dashboard>('/api/dashboard/', token)

export const unload = (token: string, palletId: number) =>
  api<Pallet>(`/api/pallets/${palletId}/unload/`, { token, method: 'POST' })
