import { baseApi } from '../../api/baseApi'
import type { LoginResponse, User } from '../../api/types'

const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, { username: string; password: string }>({
      // Long timeout: a sleeping free-tier server can take about a minute to wake.
      query: (body) => ({ url: '/api/auth/login/', method: 'POST', body, timeout: 90_000 }),
    }),
    getMe: build.query<User, void>({
      query: () => ({ url: '/api/auth/me/', timeout: 90_000 }),
      providesTags: ['Me'],
    }),
    logout: build.mutation<null, void>({
      query: () => ({ url: '/api/auth/logout/', method: 'POST', timeout: 5_000 }),
    }),
  }),
})

export const { useLoginMutation, useGetMeQuery, useLogoutMutation } = authApi
