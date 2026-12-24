import { create } from 'zustand'

export const useChatStore = create((set) => ({
  currentChannelId: null,
  setCurrentChannel: (id) => set({ currentChannelId: id }),
  reset: () => set({ currentChannelId: null }),
}))
