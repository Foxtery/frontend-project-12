import { useCallback, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getChannels, getMessages } from '../api/chat.js'
import { useAuthStore } from '../stores/authStore.js'
import { useChatStore } from '../stores/chatStore.js'

export default function useChat() {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const reset = useChatStore((state) => state.reset)
  const enabled = Boolean(token && username)

  const channels = useQuery({
    queryKey: ['chat', username, 'channels'],
    queryFn: ({ signal }) => getChannels(token, signal),
    enabled,
  })
  const messages = useQuery({
    queryKey: ['chat', username, 'messages'],
    queryFn: ({ signal }) => getMessages(token, signal),
    enabled,
  })

  const logout = useCallback(() => {
    const auth = useAuthStore.getState()
    if (!token || auth.token !== token || auth.username !== username) return

    const filter = { queryKey: ['chat', username] }
    queryClient.cancelQueries(filter)
    queryClient.removeQueries(filter)
    reset()
    auth.logout()
  }, [queryClient, reset, token, username])

  const unauthorized = channels.error?.status === 401 || messages.error?.status === 401
  useEffect(() => {
    if (unauthorized) logout()
  }, [unauthorized, logout])

  function retry() {
    if (channels.isError) channels.refetch()
    if (messages.isError) messages.refetch()
  }

  return {
    username,
    logout,
    channels: channels.data,
    messages: messages.data,
    isLoading: unauthorized || channels.isPending || messages.isPending,
    isError: !unauthorized && (channels.isError || messages.isError),
    retry,
  }
}
