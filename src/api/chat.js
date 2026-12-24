function isId(value) {
  return Number.isInteger(value) || (typeof value === 'string' && value.trim() !== '')
}

async function getList(path, token, signal, isValid) {
  const response = await fetch(path, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`)
    error.status = response.status
    throw error
  }

  const data = await response.json()
  if (!Array.isArray(data) || !data.every((item) => isId(item?.id) && isValid(item))) {
    throw new Error('Некорректный формат данных чата')
  }
  return data
}

export function getChannels(token, signal) {
  return getList('/api/v1/channels', token, signal, (channel) =>
    typeof channel.name === 'string')
}

export function getMessages(token, signal) {
  return getList('/api/v1/messages', token, signal, (message) =>
    isId(message.channelId) && typeof message.username === 'string' && typeof message.body === 'string')
}
