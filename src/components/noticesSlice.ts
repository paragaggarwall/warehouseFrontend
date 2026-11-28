import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

export interface Notice {
  id: string
  message: string
}

const noticesSlice = createSlice({
  name: 'notices',
  initialState: [] as Notice[],
  reducers: {
    succeeded: {
      reducer: (state, action: PayloadAction<Notice>) => {
        state.push(action.payload)
      },
      prepare: (message: string) => ({ payload: { id: nanoid(), message } }),
    },
    dismissed: (state, action: PayloadAction<string>) =>
      state.filter((notice) => notice.id !== action.payload),
  },
})

export const { succeeded, dismissed } = noticesSlice.actions
export const noticesReducer = noticesSlice.reducer
