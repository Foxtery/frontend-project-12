import { useStores } from '../stores/context.js'
import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore.js'
import { useChatStore } from '../stores/chatStore.js'

export default function useLogout() {
  const { authStore } = useStores()
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const reset = useChatStore((state) => state.reset)

  return useCallback(() => {
    const auth = authStore.getState()
    if (!token || auth.token !== token || auth.username !== username) return

    const filter = { queryKey: ['chat', username] }
    queryClient.cancelQueries(filter)
    queryClient.removeQueries(filter)
    const mutations = queryClient.getMutationCache()
    mutations.findAll({ mutationKey: ['chat', username] }).forEach((item) => mutations.remove(item))
    reset()
    auth.logout()
  }, [authStore, queryClient, reset, token, username])
}
