import { useStores } from '../stores/context.js'
import { cleanText } from '../profanity.js'
import useToast from './useToast.js'
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { sendMessage } from '../api/chat.js'
import { hasChannel } from '../channelCache.js'
import { addMessage } from '../messageCache.js'
import { useAuthStore } from '../stores/authStore.js'

function describeError(error) {
  if (error.message === 'OFFLINE') return 'messages.offline'
  if (error.status) return 'messages.sendError'
  return 'messages.unconfirmed'
}

export default function useSendMessage(channelId, logout) {
  const { authStore, chatStore } = useStores()
  const notify = useToast()
  const queryClient = useQueryClient()
  const username = useAuthStore((state) => state.username)
  const token = useAuthStore((state) => state.token)
  const mutationKey = ['chat', username, 'send', channelId]
  const isSending = useIsMutating({ mutationKey }) > 0
  const { mutateAsync } = useMutation({
    mutationKey,
    mutationFn: (message) => sendMessage(token, message),
    networkMode: 'always',
    retry: false,
    gcTime: 0,
  })

  async function send(body) {
    if (!body.trim() || channelId == null || queryClient.isMutating({ mutationKey })) return false

    const session = authStore.getState()
    const chat = chatStore.getState()
    const signal = chat.getRequestSignal()
    chat.setSendError(channelId, null)
    try {
      const message = await mutateAsync({ body: cleanText(body), username, channelId, signal })
      if (signal.aborted || session !== authStore.getState() || !hasChannel(queryClient, username, channelId)) return false

      addMessage(queryClient, username, message)
      chat.clearDraft(channelId)
      return true
    } catch (error) {
      if (signal.aborted || session !== authStore.getState()) return false
      if (error.status === 401) logout()
      else if (hasChannel(queryClient, username, channelId)) {
        const key = describeError(error)
        notify(key, error)
        chat.setSendError(channelId, key)
      }
      return false
    }
  }

  return { send, isSending }
}
