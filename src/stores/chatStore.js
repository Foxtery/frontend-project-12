import { create } from 'zustand'

export const useChatStore = create((set) => ({
  currentChannelId: null,
  drafts: {},
  sendErrors: {},
  setCurrentChannel: (id) => set({ currentChannelId: id }),
  setDraft: (id, text) => set((state) => ({
    drafts: { ...state.drafts, [id]: text },
    sendErrors: { ...state.sendErrors, [id]: null },
  })),
  clearDraft: (id) => set((state) => ({
    drafts: { ...state.drafts, [id]: '' },
    sendErrors: { ...state.sendErrors, [id]: null },
  })),
  setSendError: (id, message) => set((state) => ({
    sendErrors: { ...state.sendErrors, [id]: message },
  })),
  reset: () => set({ currentChannelId: null, drafts: {}, sendErrors: {} }),
}))
