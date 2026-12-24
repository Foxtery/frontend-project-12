import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { sendMessage } from '../api/chat.js'
import { hasChannel } from '../channelCache.js'
import { addMessage } from '../messageCache.js'
import { useAuthStore } from '../stores/authStore.js'
import { useChatStore } from '../stores/chatStore.js'

function describeError(error) {
  if (error.message === 'OFFLINE') return 'Нет сети. Повторите отправку после подключения.'
  if (error.status) return 'Не удалось отправить сообщение. Попробуйте ещё раз.'
  return 'Не удалось подтвердить отправку сообщения. Перед повтором проверьте историю.'
}

export default function useSendMessage(channelId, logout) {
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

    const session = useAuthStore.getState()
    const chat = useChatStore.getState()
    chat.setSendError(channelId, null)
    try {
      const message = await mutateAsync({ body, username, channelId })
      if (session !== useAuthStore.getState() || !hasChannel(queryClient, username, channelId)) return false

      addMessage(queryClient, username, message)
      chat.clearDraft(channelId)
      return true
    } catch (error) {
      if (session !== useAuthStore.getState()) return false
      if (error.status === 401) logout()
      else if (hasChannel(queryClient, username, channelId)) chat.setSendError(channelId, describeError(error))
      return false
    }
  }

  return { send, isSending }
}
