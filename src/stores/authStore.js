import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      username: null,
      login: ({ token, username }) => set({ token, username }),
      logout: () => {
        set({ token: null, username: null })
        useAuthStore.persist.clearStorage()
      },
    }),
    {
      name: 'auth-storage',
      partialize: ({ token, username }) => ({ token, username }),
    },
  ),
)
