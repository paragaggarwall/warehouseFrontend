import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'

import { signedOut, type AuthState } from '../features/auth/authSlice'

const currentToken = (state: unknown) => (state as { auth: AuthState }).auth.token

const rawBaseQuery = fetchBaseQuery({
  baseUrl: __API_BASE_URL__,
  timeout: 20_000,
  prepareHeaders: (headers, { getState }) => {
    const token = currentToken(getState())
    if (token) headers.set('Authorization', `Token ${token}`)
    return headers
  },
})

/** Adds one rule to every request: a 401 ends the session. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const tokenUsed = currentToken(api.getState())
  const result = await rawBaseQuery(args, api, extraOptions)
  // A late reply for an old token must not end a newer session.
  if (result.error?.status === 401 && tokenUsed && currentToken(api.getState()) === tokenUsed) {
    api.dispatch(signedOut({ expired: true }))
  }
  return result
}

// Each feature adds its endpoints with baseApi.injectEndpoints().
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Me', 'Map', 'Shuttle', 'Dashboard', 'Users'],
  endpoints: () => ({}),
})
