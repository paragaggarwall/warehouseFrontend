import { baseApi } from '../../api/baseApi'
import type { Dashboard } from '../../api/types'

const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getDashboard: build.query<Dashboard, void>({
      query: () => ({ url: '/api/dashboard/', timeout: 10_000 }),
      providesTags: ['Dashboard'],
    }),
  }),
})

export const { useGetDashboardQuery } = dashboardApi
