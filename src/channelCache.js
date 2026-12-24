import { cleanChannel } from './profanity.js'
import { isChannel } from './api/chat.js'
import { useChatStore } from './stores/chatStore.js'

export const channelsKey = (username) => ['chat', username, 'channels']
export const messagesKey = (username) => ['chat', username, 'messages']

export function hasChannel(client, username, id) {
  const channels = client.getQueryData(channelsKey(username))
  return channels?.some((channel) => String(channel.id) === String(id))
}

// После переподключения список может измениться без события removeChannel.
export function reconcileChannels(client, username, channels) {
  const ids = new Set(channels.map(({ id }) => String(id)))
  const chat = useChatStore.getState()
  const localIds = new Set([
    ...Object.keys(chat.drafts), ...Object.keys(chat.sendErrors),
    chat.currentChannelId, chat.modal?.channelId,
  ])
  for (const id of localIds) {
    if (id != null && !ids.has(String(id))) chat.forgetChannel(id)
  }

  client.setQueryData(messagesKey(username), (messages) => {
    if (!messages) return
    const remaining = messages.filter((message) => ids.has(String(message.channelId)))
    if (remaining.length !== messages.length) return remaining
  })
}

export function applyChannelChange(client, username, action, channel) {
  if (channel?.id == null || (action !== 'remove' && !isChannel(channel))) return

  const key = channelsKey(username)
  const id = String(channel.id)
  const removedKey = ['chat', username, 'removed', id]
  if (action === 'remove') client.setQueryData(removedKey, true)
  else if (client.getQueryData(removedKey)) return

  // Не даём GET, начатому до события, затереть изменение.
  const fetching = client.getQueryState(key)?.fetchStatus === 'fetching'
  if (fetching) client.cancelQueries({ queryKey: key })
  const channels = client.getQueryData(key)
  if (channels) {
    const existing = channels.find((item) => String(item.id) === id)
    if (action === 'create' && !existing) {
      client.setQueryData(key, [...channels, cleanChannel(channel)])
    } else if (action === 'rename' && existing && existing.name !== channel.name) {
      client.setQueryData(key, channels.map((item) => item === existing ? cleanChannel(channel) : item))
    } else if (action === 'remove' && existing) {
      const remaining = channels.filter((item) => item !== existing)
      client.setQueryData(key, remaining)
      reconcileChannels(client, username, remaining)
    }
  }
  if (fetching || !channels) client.invalidateQueries({ queryKey: key })
}
