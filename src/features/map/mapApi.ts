import { baseApi } from '../../api/baseApi'
import type { LoadPalletInput, Pallet, WarehouseMap } from '../../api/types'

const mapApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMap: build.query<WarehouseMap, void>({
      query: () => ({ url: '/api/map/', timeout: 10_000 }),
      providesTags: ['Map'],
    }),
    // invalidatesTags also runs when the request fails (409, timeout), so the map
    // is refetched exactly when the screen is most likely to be out of date.
    loadPallet: build.mutation<Pallet, LoadPalletInput>({
      query: (body) => ({ url: '/api/pallets/', method: 'POST', body }),
      invalidatesTags: ['Map', 'Dashboard'],
    }),
    unloadPallet: build.mutation<Pallet, number>({
      query: (palletId) => ({ url: `/api/pallets/${palletId}/unload/`, method: 'POST' }),
      invalidatesTags: ['Map', 'Dashboard'],
    }),
  }),
})

export const { useGetMapQuery, useLoadPalletMutation, useUnloadPalletMutation } = mapApi
