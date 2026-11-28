import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export const TOKEN_KEY = 'warehouse.token'

export interface AuthState {
  /** Only the token is kept. The user and role always come from the API. */
  token: string | null
  /** True after the API rejected the token, to explain why the login page appeared. */
  expired: boolean
}

const initialState: AuthState = {
  token: localStorage.getItem(TOKEN_KEY),
  expired: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (_state, action: PayloadAction<string>) => ({
      token: action.payload,
      expired: false,
    }),
    signedOut: (_state, action: PayloadAction<{ expired: boolean }>) => ({
      token: null,
      expired: action.payload.expired,
    }),
    tokenChangedElsewhere: (_state, action: PayloadAction<string | null>) => ({
      token: action.payload,
      expired: false,
    }),
  },
})

export const { signedIn, signedOut, tokenChangedElsewhere } = authSlice.actions
export const authReducer = authSlice.reducer
