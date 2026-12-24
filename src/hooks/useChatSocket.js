import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore.js'
import { addMessage, messagesKey } from '../messageCache.js'

export default function useChatSocket(socket, username, token) {
  const queryClient = useQueryClient()
  const [disconnected, setDisconnected] = useState(socket.connected === false)

  useEffect(() => {
    const session = useAuthStore.getState()
    let needsSync = socket.connected === false

    function onMessage(message) {
      if (session === useAuthStore.getState()) addMessage(queryClient, username, message)
    }

    function onDisconnect() {
      needsSync = true
      setDisconnected(true)
    }

    function onConnect() {
      setDisconnected(false)
      if (!needsSync || session !== useAuthStore.getState()) return
      needsSync = false
      queryClient.invalidateQueries({ queryKey: messagesKey(username) })
    }

    socket.on('newMessage', onMessage)
    socket.on('disconnect', onDisconnect)
    socket.on('connect', onConnect)
    return () => {
      socket.off('newMessage', onMessage)
      socket.off('disconnect', onDisconnect)
      socket.off('connect', onConnect)
    }
  }, [socket, username, token, queryClient])

  return disconnected
}
