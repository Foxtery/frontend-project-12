import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore.js'
import { applyChannelChange } from '../channelCache.js'
import { addMessage } from '../messageCache.js'

export default function useChatSocket(socket, username, token) {
  const queryClient = useQueryClient()
  const [disconnected, setDisconnected] = useState(socket.connected === false)

  useEffect(() => {
    const session = useAuthStore.getState()
    let needsSync = socket.connected === false

    function onMessage(message) {
      if (session === useAuthStore.getState()) addMessage(queryClient, username, message)
    }

    function channelHandler(action) {
      return (channel) => {
        if (session === useAuthStore.getState()) {
          applyChannelChange(queryClient, username, action, channel)
        }
      }
    }

    const onCreate = channelHandler('create')
    const onRename = channelHandler('rename')
    const onRemove = channelHandler('remove')

    function onDisconnect() {
      needsSync = true
      setDisconnected(true)
    }

    function onConnect() {
      setDisconnected(false)
      if (!needsSync || session !== useAuthStore.getState()) return
      needsSync = false
      queryClient.invalidateQueries({ queryKey: ['chat', username] })
    }

    socket.on('newMessage', onMessage)
    socket.on('newChannel', onCreate)
    socket.on('renameChannel', onRename)
    socket.on('removeChannel', onRemove)
    socket.on('disconnect', onDisconnect)
    socket.on('connect', onConnect)
    return () => {
      socket.off('newMessage', onMessage)
      socket.off('newChannel', onCreate)
      socket.off('renameChannel', onRename)
      socket.off('removeChannel', onRemove)
      socket.off('disconnect', onDisconnect)
      socket.off('connect', onConnect)
    }
  }, [socket, username, token, queryClient])

  return disconnected
}
