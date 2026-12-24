function isId(value) {
  return Number.isInteger(value) || (typeof value === 'string' && value.trim() !== '')
}

export function isMessage(item) {
  return isId(item?.id) && isId(item.channelId)
    && typeof item.username === 'string' && typeof item.body === 'string'
}

async function request(path, token, options) {
  const response = await fetch(path, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`)
    error.status = response.status
    throw error
  }

  return response.json()
}

async function getList(path, token, signal, isValid) {
  const data = await request(path, token, { signal })
  if (!Array.isArray(data) || !data.every(isValid)) {
    throw new Error('Некорректный формат данных чата')
  }
  return data
}

export function getChannels(token, signal) {
  return getList('/api/v1/channels', token, signal, (channel) =>
    isId(channel?.id) && typeof channel.name === 'string')
}

export function getMessages(token, signal) {
  return getList('/api/v1/messages', token, signal, isMessage)
}

export async function sendMessage(token, { body, channelId, username }) {
  if (navigator.onLine === false) throw new Error('OFFLINE')

  const message = await request('/api/v1/messages', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body, channelId, username }),
    signal: AbortSignal.timeout(12_000),
  })

  if (!isMessage(message) || String(message.channelId) !== String(channelId)
    || message.username !== username || message.body !== body) {
    throw new Error('INVALID_MESSAGE_RESPONSE')
  }
  return message
}
