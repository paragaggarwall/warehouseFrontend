import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export const TOKEN_KEY = 'warehouse.token'

export interface AuthState {
  /** Only the token is kept. The user and role always come from the API. */
  token: string | null
  /** Why the last session ended: the API rejected the token, or someone signed out. */
  ended: 'expired' | 'signedOut' | null
}

const initialState: AuthState = {
  token: localStorage.getItem(TOKEN_KEY),
  ended: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (_state, action: PayloadAction<string>): AuthState => ({
      token: action.payload,
      ended: null,
    }),
    signedOut: (_state, action: PayloadAction<{ expired: boolean }>): AuthState => ({
      token: null,
      ended: action.payload.expired ? 'expired' : 'signedOut',
    }),
    tokenChangedElsewhere: (_state, action: PayloadAction<string | null>): AuthState => ({
      token: action.payload,
      ended: action.payload ? null : 'signedOut',
    }),
  },
})

export const { signedIn, signedOut, tokenChangedElsewhere } = authSlice.actions
export const authReducer = authSlice.reducer
