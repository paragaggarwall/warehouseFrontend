import { baseApi } from '../../api/baseApi'
import type { Shuttle } from '../../api/types'

const shuttleApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getShuttle: build.query<Shuttle, void>({
      query: () => ({ url: '/api/shuttle/', timeout: 10_000 }),
      providesTags: ['Shuttle'],
    }),
  }),
})

export const { useGetShuttleQuery } = shuttleApi
