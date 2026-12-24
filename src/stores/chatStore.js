import { createStore, useStore } from 'zustand'
import { useStores } from './context.js'

export function useChatStore(selector) {
  const { chatStore } = useStores()
  return useStore(chatStore, selector)
}

export function createChatStore() {
  let requests = new AbortController()

  return createStore((set) => ({
    getRequestSignal: () => requests.signal,
    cancelRequests: () => {
      requests.abort()
      requests = new AbortController()
    },
    currentChannelId: null,
    modal: null,
    openModal: (action, channelId = null) => set({ modal: { action, channelId } }),
    closeModal: () => set({ modal: null }),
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
    forgetChannel: (id) => set((state) => {
      const drafts = { ...state.drafts }
      const sendErrors = { ...state.sendErrors }
      delete drafts[id]
      delete sendErrors[id]
      return {
        drafts,
        sendErrors,
        modal: String(state.modal?.channelId) === String(id) ? null : state.modal,
        currentChannelId: String(state.currentChannelId) === String(id) ? null : state.currentChannelId,
      }
    }),
    reset: () => set({ currentChannelId: null, modal: null, drafts: {}, sendErrors: {} }),
  }))
}
