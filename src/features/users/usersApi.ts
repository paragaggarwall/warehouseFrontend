import { baseApi } from '../../api/baseApi'
import type { AssignableRole, ManagedUser } from '../../api/types'

const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUsers: build.query<ManagedUser[], void>({
      query: () => '/api/users/',
      providesTags: ['Users'],
    }),
    createUser: build.mutation<
      ManagedUser,
      { username: string; password: string; role: AssignableRole }
    >({
      query: (body) => ({ url: '/api/users/', method: 'POST', body }),
      invalidatesTags: ['Users'],
    }),
    changeRole: build.mutation<ManagedUser, { id: number; role: AssignableRole }>({
      query: ({ id, role }) => ({ url: `/api/users/${id}/`, method: 'PATCH', body: { role } }),
      invalidatesTags: ['Users'],
    }),
    setPassword: build.mutation<null, { id: number; password: string }>({
      query: ({ id, password }) => ({
        url: `/api/users/${id}/set-password/`,
        method: 'POST',
        body: { password },
      }),
      invalidatesTags: ['Users'],
    }),
    removeAccess: build.mutation<ManagedUser, number>({
      query: (id) => ({ url: `/api/users/${id}/deactivate/`, method: 'POST' }),
      invalidatesTags: ['Users'],
    }),
  }),
})

export const {
  useGetUsersQuery,
  useCreateUserMutation,
  useChangeRoleMutation,
  useSetPasswordMutation,
  useRemoveAccessMutation,
} = usersApi
