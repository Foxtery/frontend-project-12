import { createStore, useStore } from 'zustand'
import { persist } from 'zustand/middleware'
import { useStores } from './context.js'

export function useAuthStore(selector) {
  const { authStore } = useStores()
  return useStore(authStore, selector)
}

export const createAuthStore = () => createStore(
  persist(
    (set, get, store) => ({
      token: null,
      username: null,
      login: ({ token, username }) => set({ token, username }),
      logout: () => {
        set({ token: null, username: null })
        store.persist.clearStorage()
      },
    }),
    {
      name: 'auth-storage',
      partialize: ({ token, username }) => ({ token, username }),
    },
  ),
)
