import { cleanChannel } from '../profanity.js'
import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getChannels, getMessages } from '../api/chat.js'
import { channelsKey, messagesKey, reconcileChannels } from '../channelCache.js'
import { mergeMessages } from '../messageCache.js'
import useChatSocket from './useChatSocket.js'
import { useAuthStore } from '../stores/authStore.js'
import useToast from './useToast.js'
import useLogout from './useLogout.js'

export default function useChat(socket) {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const notify = useToast()
  const logout = useLogout()
  const enabled = Boolean(token && username)
  const disconnected = useChatSocket(socket, username, token)

  const channels = useQuery({
    queryKey: channelsKey(username),
    queryFn: async ({ signal }) => {
      const list = await getChannels(token, signal)
      return list.map(cleanChannel)
    },
    enabled,
  })
  const messages = useQuery({
    queryKey: messagesKey(username),
    queryFn: async ({ signal, queryKey }) => {
      const history = await getMessages(token, signal)
      return mergeMessages(queryClient.getQueryData(queryKey), history)
    },
    enabled,
  })

  useEffect(() => {
    if (channels.data && !channels.isFetching && token === useAuthStore.getState().token
      && channels.data === queryClient.getQueryData(channelsKey(username))) {
      reconcileChannels(queryClient, username, channels.data)
    }
  }, [channels.data, channels.isFetching, messages.data, queryClient, username, token])

  const unauthorized = channels.error?.status === 401 || messages.error?.status === 401
  useEffect(() => {
    if (unauthorized) logout()
  }, [unauthorized, logout])

  const loadError = channels.error ?? messages.error
  useEffect(() => {
    if (loadError && !unauthorized && token === useAuthStore.getState().token) {
      notify('chat.loadError', loadError)
    }
  }, [loadError, unauthorized, token, notify])

  function retry() {
    if (channels.isError) channels.refetch()
    if (messages.isError) messages.refetch()
  }

  return {
    username,
    disconnected,
    logout,
    channels: channels.data,
    messages: messages.data,
    isLoading: unauthorized || channels.isPending || messages.isPending,
    isError: !unauthorized && (channels.isError || messages.isError),
    retry,
  }
}
