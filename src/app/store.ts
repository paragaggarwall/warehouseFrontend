import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import { baseApi } from '../api/baseApi'
import {
  authReducer,
  signedIn,
  signedOut,
  TOKEN_KEY,
  tokenChangedElsewhere,
  type AuthState,
} from '../features/auth/authSlice'
import { noticesReducer } from '../components/noticesSlice'

// Side effects of a session change live here, so reducers stay pure.
const sessionListener = createListenerMiddleware<{ auth: AuthState }>()

sessionListener.startListening({
  matcher: isAnyOf(signedIn, signedOut, tokenChangedElsewhere),
  effect: (_action, listener) => {
    const { token } = listener.getState().auth
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
    // Never show one user's cached data to the next.
    listener.dispatch(baseApi.util.resetApiState())
  },
})

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notices: noticesReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (defaults) =>
    defaults().prepend(sessionListener.middleware).concat(baseApi.middleware),
})

// Enables refetching when the window regains focus or the network returns.
setupListeners(store.dispatch)

// Tabs share localStorage. Follow a sign-in or sign-out made in another tab.
window.addEventListener('storage', (event) => {
  if (event.key === TOKEN_KEY && event.newValue !== store.getState().auth.token) {
    store.dispatch(tokenChangedElsewhere(event.newValue))
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
