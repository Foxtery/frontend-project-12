import { cleanMessage } from './profanity.js'
import { isMessage } from './api/chat.js'
import { hasChannel, messagesKey } from './channelCache.js'

// Сохраняем порядок истории и события, пришедшие после начала GET.
export function mergeMessages(previous = [], incoming) {
  const byId = new Map()
  for (const message of incoming) byId.set(String(message.id), cleanMessage(message))
  for (const message of previous) {
    const id = String(message.id)
    if (!byId.has(id)) byId.set(id, message)
  }
  return [...byId.values()]
}

export function addMessage(queryClient, username, message) {
  if (!isMessage(message) || hasChannel(queryClient, username, message.channelId) === false) return

  queryClient.setQueryData(messagesKey(username), (messages = []) => {
    if (messages.some(({ id }) => String(id) === String(message.id))) return
    return [...messages, cleanMessage(message)]
  })
}
